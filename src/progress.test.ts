import { expect, test } from 'vitest'
import { loadAll, subjects } from './content'
import { REVIEW, again, due, isReview, nextRoute, plan } from './plan'
import { progress, extendStreak, parseBackup, review, streakAlive, upgrade, type Card } from './progress'

await loadAll()

// Testy sprawdzają pełny zakres; poziom podstawowy ma własny test.
progress.advanced = subjects.map(s => s.id)

const day = 20000
const none = { count: 0, last: 0, freezes: 0, record: 0 }

test('powtórki: odstęp rośnie po trafieniu w terminie, błąd zaczyna od nowa', () => {
  const a = review(undefined, true, day)
  expect(a).toEqual({ box: 1, due: day + 3 })
  expect(review(a, true, day + 1)).toBe(a)
  const b = review(a, true, day + 3)
  expect(b).toEqual({ box: 2, due: day + 10 })
  expect(review(b, false, day + 4)).toEqual({ box: 0, due: day + 5 })
  let c: Card = b
  for (let i = 0; i < 9; i++) c = review(c, true, c.due)
  expect(c.box).toBe(5)
})

test('seria dni: raz dziennie, mrożenie ratuje przerwę, rekord zostaje', () => {
  let s = extendStreak(none, day)
  expect(extendStreak(s, day)).toBe(s)
  for (let i = 1; i < 7; i++) s = extendStreak(s, day + i)
  expect(s).toEqual({ count: 7, last: day + 6, freezes: 1, record: 7 })
  expect(streakAlive(s, day + 8)).toBe(true)
  expect(streakAlive(s, day + 9)).toBe(false)
  expect(extendStreak(s, day + 8)).toEqual({ count: 8, last: day + 8, freezes: 0, record: 8 })
  expect(extendStreak(s, day + 9)).toMatchObject({ count: 1, record: 7 })
})

test('każdy dział daje lekcję z 10 zadań, najpierw nowych', () => {
  for (const t of subjects.flatMap(s => s.topics)) {
    const skill = { [t.route]: 1.5 } // przy tym poziomie nic nie jest za trudne
    if (t.exam || t.phrases) continue
    const first = plan(t.route, { cards: {}, skill }, day)
    expect(first.length, t.route).toBe(10)
    const size = (t.tasks?.length ?? 0) + (t.generators?.length ?? 0)
    if (size < 10) continue
    const cards = Object.fromEntries(first.map(q => [q.id, review(undefined, true, day)]))
    const unseen = new Set(plan(t.route, { cards, skill }, day).map(q => q.id).filter(id => !cards[id])).size
    expect(unseen, t.route).toBe(Math.min(10, size - 10))
  }
})

test('egzamin: każde zadanie raz, po kolei, bez powtórek z innych działów', () => {
  const cards = Object.fromEntries(['fractions-01', 'powers-01', 'egzamin-2025-03'].map(id => [id, { box: 0, due: 0 }]))
  const exam = subjects.flatMap(s => s.topics).find(t => t.exam)!
  expect(plan(exam.route, { cards, skill: {} }, day).map(q => q.id)).toEqual(exam.tasks!.map(t => t.id))
})

test('po lekcji: ten sam dział tylko z nowymi zadaniami, nigdy ten sam egzamin', () => {
  const state = { cards: {} as Record<string, Card>, unlocked: [], intros: [], sessions: {} }
  expect(nextRoute('chemistry/salts', state, day)).toBe('chemistry/salts')
  expect(nextRoute('math/egzamin-2025', state, day)).not.toBe('math/egzamin-2025')
  const all = subjects.find(s => s.id === 'informatics')!.topics.flatMap(t => [...(t.tasks ?? []), ...(t.generators ?? [])]).map(t => [t.id, { box: 1, due: day + 3 }])
  const done = { ...state, cards: Object.fromEntries(all) }
  expect(nextRoute('informatics/basics', done, day)).toBeNull()
  expect(nextRoute('informatics/basics', done, day + 3)).toBe('informatics/basics')
  // Powtórki z informatyki nie wchodzą w matematykę.
  expect(nextRoute('math/egzamin-2025', done, day + 3)).toMatch(/^math\//)
  expect(nextRoute('informatics/usunięty', done, day + 3)).toBe('powtorka/informatics')
  expect(nextRoute('informatics/usunięty', done, day + 3, false)).toMatch(/^informatics\//)
})

test('poziom podstawowy: pełne lekcje bez najtrudniejszych zadań, egzamin cały', () => {
  progress.advanced = []
  for (const t of subjects.flatMap(s => s.topics).filter(t => !t.phrases)) {
    const questions = plan(t.route, { cards: {}, skill: { [t.route]: 4 } }, day)
    expect(questions.length, t.route).toBe(t.exam ? t.tasks!.length : 10)
    const hard = new Set(t.tasks?.filter(x => x.level === 3).map(x => x.id))
    if (!t.exam) expect(questions.some(q => hard.has(q.id)), t.route).toBe(false)
    expect(new Set(questions.map(q => q.question + JSON.stringify([q.figure, q.material]) + q.board)).size, t.route).toBe(questions.length)
  }
  const salts = subjects.flatMap(s => s.topics).find(t => t.route === 'chemistry/salts')!
  const hardest = salts.tasks!.find(t => t.level === 3)!.id
  expect(due({ [hardest]: { box: 0, due: day } }, day)).toEqual([])
  progress.advanced = subjects.map(s => s.id)
  expect(due({ [hardest]: { box: 0, due: day } }, day).length).toBe(1)
})

test('dogrywka generatora ma inne liczby', () => {
  for (let i = 0; i < 50; i++) {
    const q = plan('math/linear-equations', { cards: {}, skill: {} }, day)[0]
    expect(again(q).question).not.toBe(q.question)
  }
})

test('lekcja miesza zaległe powtórki z innych działów przedmiotu', () => {
  const cards = Object.fromEntries(['salts-01', 'salts-02', 'salts-03', 'salts-04', 'ecology-01'].map(id => [id, { box: 1, due: day }]))
  const labels = plan('chemistry/acids', { cards, skill: {} }, day).filter(q => q.label)
  expect(labels.map(q => q.label)).toEqual(Array(3).fill('Powtórka: Sole'))
  expect(due(cards, day).length).toBe(5)
  expect(due(cards, day - 1).length).toBe(0)
  expect(plan(REVIEW, { cards, skill: {} }, day).length).toBe(5)
  const own = plan(`${REVIEW}/chemistry`, { cards, skill: {} }, day)
  expect(own.map(q => q.id).sort()).toEqual(['salts-01', 'salts-02', 'salts-03', 'salts-04'])
  expect(own.every(isReview)).toBe(true)
})

test('błędne zadanie wraca, także gdy zniknęło z treści', () => {
  const [q] = plan('chemistry/salts', { cards: {}, skill: {} }, day)
  const r = again(q)
  expect(r.options[r.correct]).toBe(q.options[q.correct])
  expect(again({ ...q, id: 'usunięte' }).question).toBe(q.question)
})

test('stary zapis przechodzi do nowej wersji', () => {
  const v1 = { version: 1, best: { x: 50 }, sessions: { a: { questions: [1, 2], index: 1 } } }
  expect(upgrade(v1)).toMatchObject({ version: 2, sessions: { a: { first: 2, index: 1 } } })
})

test('kopia postępu: poprawna wraca, uszkodzona jest odrzucana', () => {
  const good = { version: 2, cards: { a: { box: 1, due: day } }, streak: { count: 2, last: day, freezes: 1, record: 4 }, sessions: { x: {} } }
  // Kopia sprzed skrzynek dostaje wartości domyślne.
  expect(parseBackup(JSON.stringify(good))).toEqual({
    ...good, sessions: {}, skill: {}, loot: { chests: 0, pity: 0, crystals: 0, owned: [] }, unlocked: [], intros: [], advanced: [], calm: false, theme: 'auto',
    profile: { xp: 100, points: 100, owned: [], wear: {}, name: '' },
  })
  for (const bad of ['', '[]', 'null', '{"version":9}', { ...good, streak: null }, { ...good, loot: { chests: -1 } }, { ...good, unlocked: 'x' }, { ...good, skill: { a: 99 } }, { ...good, profile: { xp: -5 } }, { ...good, cards: { a: { box: 99, due: 1 } } }, { ...good, cards: { a: null } }])
    expect(parseBackup(typeof bad === 'string' ? bad : JSON.stringify(bad)), JSON.stringify(bad)).toBeNull()
})
