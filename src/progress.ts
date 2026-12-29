import { useSyncExternalStore } from 'react'
import type { Question } from './content'
import { debug } from './debug'
import { FREEZE_LEVEL, levelOf, type Slot } from './shop'
import { MAX_SKILL } from './skill'

export type Session = {
  questions: Question[]
  /** Liczba zadań bez dogrywki; dalej są powtórzone błędne. */
  first: number
  index: number
  picked: number | null
  /** W obecnym zadaniu szachowym był już zły ruch, więc nie liczy się za pierwszym razem. */
  slipped?: boolean
  correct: number
  points: number
  combo: number
  maxCombo: number
  /** Punkty za ostatnią odpowiedź. */
  reward?: number
  /** Odpowiedzi na nowe lub zaległe zadania; bez nich nie ma skrzynki. */
  useful?: number
  /** Suma punktów profilu na początku lekcji. */
  xp?: number
  /** Medal działu na początku lekcji. */
  level?: number
}

/** Pamięć zadania lub generatora: stopień utrwalenia i dzień następnej powtórki. */
export type Card = { box: number; due: number }
export type Loot = { chests: number; pity: number; crystals: number; owned: string[] }
export type Streak = { count: number; last: number; freezes: number; record: number }

/** `xp` to suma na poziom, `points` to saldo do wydania. */
export type Profile = { xp: number; points: number; owned: string[]; wear: Partial<Record<Slot, string>>; name: string }

export const THEMES = ['auto', 'light', 'dark'] as const
export type Theme = (typeof THEMES)[number]

export type Progress = {
  version: 2
  cards: Record<string, Card>
  /** Poziom ucznia w działach, zob. skill.ts. */
  skill: Record<string, number>
  streak: Streak
  loot: Loot
  profile: Profile
  /** Działy odkryte na mapie samym wejściem (dawniej także testem na przeskok) albo w trybie testowym. */
  unlocked: string[]
  /** Działy z zaliczonym wprowadzeniem. */
  intros: string[]
  /** Przedmioty z włączonym poziomem zaawansowanym. */
  advanced: string[]
  /** Tryb spokojny: bez serii i skrzynek. */
  calm: boolean
  theme: Theme
  sessions: Record<string, Session>
}

const KEY = 'cerebri' // dawna nazwa; zmiana skasowałaby postęp uczniów
// shortcut: stałe odstępy zamiast FSRS, zmień, gdy będą dane o trafności powtórek
const INTERVALS = [1, 3, 7, 14, 30, 60]
export const maxFreezes = (xp = progress.profile.xp) => (levelOf(xp) >= FREEZE_LEVEL ? 3 : 2)
export const NAME_LENGTH = 14

/** Numer dnia w czasie lokalnym, żeby seria kończyła się o północy ucznia. */
export const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000) + debug.days

export function review(card: Card | undefined, hit: boolean, day: number): Card {
  if (!hit) return { box: 0, due: day + INTERVALS[0] }
  if (card && card.due > day) return card // ćwiczenie przed terminem nie utrwala na zapas
  const box = Math.min((card?.box ?? 0) + 1, INTERVALS.length - 1)
  return { box, due: day + INTERVALS[box] }
}

export const streakAlive = (s: Streak, day: number) => s.count > 0 && day - s.last - 1 <= s.freezes

export function extendStreak(s: Streak, day: number, max = maxFreezes()): Streak {
  if (s.count > 0 && s.last >= day) return s
  const alive = streakAlive(s, day)
  const count = alive ? s.count + 1 : 1
  const left = alive ? s.freezes - (day - s.last - 1) : s.freezes
  return {
    count,
    last: day,
    freezes: Math.min(max, left + (count % 7 === 0 ? 1 : 0)),
    record: Math.max(s.record, count),
  }
}

const fresh = (): Progress => ({
  version: 2, cards: {}, skill: {}, streak: { count: 0, last: 0, freezes: 0, record: 0 },
  loot: { chests: 0, pity: 0, crystals: 0, owned: [] },
  profile: { xp: 0, points: 0, owned: [], wear: {}, name: '' }, unlocked: [], intros: [], advanced: [], calm: false, theme: 'auto', sessions: {},
})

export function upgrade(saved: any): Progress | null {
  if (saved?.version === 2) {
    // Kto uczył się przed wprowadzeniem profilu, dostaje po 100 punktów za każde poznane zadanie.
    const earned = Object.keys(saved.cards ?? {}).length * 100
    return { ...fresh(), profile: { ...fresh().profile, xp: earned, points: earned }, ...saved }
  }
  if (saved?.version !== 1) return null
  const sessions = Object.entries<any>(saved.sessions ?? {}).map(([k, s]) => [k, { ...s, first: s.questions.length }])
  return { ...fresh(), sessions: Object.fromEntries(sessions) }
}

function load(): Progress {
  try {
    return upgrade(JSON.parse(localStorage.getItem(KEY) ?? 'null')) ?? fresh()
  } catch {
    return fresh()
  }
}

export const progress = load()

/** Bierze zapis z pamięci, jeśli zmieniła go inna karta albo Azure (src/bridge.ts). Bez tego następny zapis by to skasował. */
export function refresh() {
  try {
    const saved = localStorage.getItem(KEY)
    if (!saved || saved === JSON.stringify(progress)) return
    const next = upgrade(JSON.parse(saved))
    if (next) Object.assign(progress, next)
  } catch {
    return // Zablokowana pamięć: zostaje to, co mamy.
  }
  watchers.forEach(cb => cb())
}

const watchers = new Set<() => void>()
const watch = (cb: () => void) => {
  watchers.add(cb)
  return () => { watchers.delete(cb) }
}
/** Profil, który sam odświeża ekran, np. pasek poziomu zaraz po odpowiedzi. */
export const useProfile = () => useSyncExternalStore(watch, () => progress.profile)

export function save(change: Partial<Progress>) {
  Object.assign(progress, change)
  watchers.forEach(cb => cb())
  try {
    localStorage.setItem(KEY, JSON.stringify(progress))
  } catch {
    // Pełna lub zablokowana pamięć: lekcja działa dalej, tylko bez zapisu.
  }
}

export const petName = () => progress.profile.name || 'Koko'

export const reset = () => save(fresh())

export const exportProgress = () => JSON.stringify({ ...progress, sessions: {} })

/** Czyta plik od użytkownika, więc sprawdza każdą wartość. Zwraca null, gdy to nie jest kopia Koko. */
export function parseBackup(text: string): Progress | null {
  let data: Progress | null
  try {
    data = upgrade(JSON.parse(text))
  } catch {
    return null
  }
  if (!data) return null
  const natural = (n: unknown) => Number.isInteger(n) && (n as number) >= 0
  const { count, last, freezes, record } = data.streak ?? {}
  const cards = Object.entries(data.cards ?? {}).map(([id, c]) => [id, { box: c?.box, due: c?.due }] as const)
  const { chests, pity, crystals, owned } = data.loot ?? {}
  const texts = (a: unknown) => Array.isArray(a) && a.every(x => typeof x === 'string')
  if (![count, last, freezes, record, chests, pity, crystals].every(natural)) return null
  const skill = Object.entries(data.skill ?? {})
  if (!skill.every(([, n]) => Number.isFinite(n) && Math.abs(n) <= MAX_SKILL)) return null
  const { profile } = data
  const wear = Object.entries(profile?.wear ?? {})
  if (![profile?.xp, profile?.points].every(natural) || !texts(profile.owned) || !texts(wear.map(([, id]) => id))) return null
  if (typeof profile.name !== 'string') return null
  if (!texts(owned) || !texts(data.unlocked) || !texts(data.intros) || !texts(data.advanced)) return null
  if (!cards.every(([, c]) => natural(c.box) && c.box < INTERVALS.length && natural(c.due))) return null
  return {
    version: 2,
    cards: Object.fromEntries(cards),
    skill: Object.fromEntries(skill),
    streak: { count, last, freezes: Math.min(freezes, maxFreezes(profile.xp)), record },
    loot: { chests, pity, crystals, owned },
    profile: {
      xp: profile.xp, points: profile.points, owned: profile.owned, wear: Object.fromEntries(wear), name: profile.name.slice(0, NAME_LENGTH),
    },
    unlocked: data.unlocked,
    intros: data.intros,
    advanced: data.advanced,
    calm: data.calm === true,
    theme: THEMES.includes(data.theme) ? data.theme : 'auto',
    sessions: {},
  }
}
