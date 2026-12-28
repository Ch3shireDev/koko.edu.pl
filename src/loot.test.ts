import { expect, test } from 'vitest'
import { collectibles, loadAll, subjects, type Rarity } from './content'
import { PITY, RARITIES, buy, openChest, price } from './loot'
import { isOpen, mastery, solved, tree, visited } from './plan'
import { progress, type Card, type Loot } from './progress'

await loadAll()

// Testy sprawdzają pełny zakres; poziom podstawowy ma własny test.
progress.advanced = subjects.map(s => s.id)

const empty: Loot = { chests: 1, pity: 0, crystals: 0, owned: [] }
const topic = (route: string) => subjects.flatMap(s => s.topics).find(t => t.route === route)!
const known = (route: string, n: number, box: number): Record<string, Card> =>
  Object.fromEntries((topic(route).tasks ?? []).slice(0, n).map(t => [t.id, { box, due: 0 }]))

test('karty: unikalne, poprawne i w każdej rzadkości', () => {
  expect(new Set(collectibles.map(c => c.id)).size).toBe(collectibles.length)
  for (const c of collectibles) expect(c.title && c.text && c.icon && RARITIES[c.rarity], c.id).toBeTruthy()
  for (const r of Object.keys(RARITIES)) expect(collectibles.some(c => c.rarity === r), r).toBe(true)
})

test('skrzynki: szanse zgodne z podanymi i gwarancja epickiej', () => {
  expect(Object.values(RARITIES).reduce((s, r) => s + r.chance, 0)).toBe(100)
  const count: Record<string, number> = {}
  for (let i = 0; i < 20000; i++) {
    const { rarity } = openChest(empty).card
    count[rarity] = (count[rarity] ?? 0) + 1
  }
  for (const [r, { chance }] of Object.entries(RARITIES)) expect(Math.abs(count[r] / 200 - chance), r).toBeLessThan(2)
  for (let i = 0; i < 200; i++) {
    const r = openChest({ ...empty, pity: PITY - 1 })
    expect(['epic', 'legendary']).toContain(r.card.rarity)
    expect(r.loot.pity).toBe(0)
  }
})

test('powtórzona karta daje kryształy, zakup działa tylko raz i gdy stać', () => {
  const owned = collectibles.map(c => c.id)
  const r = openChest({ ...empty, owned }, () => 0)
  expect(r).toMatchObject({ crystals: 5, loot: { chests: 0, crystals: 5 } })
  expect(r.loot.owned.length).toBe(owned.length)
  const card = collectibles.find(c => c.rarity === ('rare' as Rarity))!
  const rich = { ...empty, crystals: price(card) }
  expect(buy(rich, card)).toMatchObject({ crystals: 0, owned: [card.id] })
  expect(buy({ ...rich, owned: [card.id] }, card).crystals).toBe(price(card))
  expect(buy({ ...rich, crystals: 1 }, card).owned).toEqual([])
})

test('drzewko: brąz w wymaganych, wprowadzenie lub rozpoczęcie odsłaniają dział', () => {
  const p = { cards: {}, unlocked: [] as string[], intros: [] as string[], sessions: {} }
  const salts = topic('chemistry/salts')
  for (const s of subjects) {
    const rows = tree(s.topics)
    const row = (route: string) => rows.findIndex(r => r.some(t => t.route === route))
    for (const t of s.topics) for (const id of t.requires ?? []) expect(row(t.route), t.route).toBeGreaterThan(row(`${s.id}/${id}`))
  }
  expect(isOpen(salts, p)).toBe(false)
  expect(isOpen(topic('chemistry/bases'), p)).toBe(true)
  expect(isOpen(salts, { ...p, cards: { ...known('chemistry/acids', 18, 1), ...known('chemistry/bases', 15, 1) } })).toBe(false)
  expect(isOpen(salts, { ...p, cards: { ...known('chemistry/acids', 18, 1), ...known('chemistry/bases', 16, 1) } })).toBe(true)
  expect(isOpen(salts, { ...p, unlocked: [salts.route] })).toBe(true)
  expect(isOpen(salts, { ...p, cards: known(salts.route, 1, 0) })).toBe(true)
  expect(isOpen(salts, { ...p, intros: [salts.route] })).toBe(true)
  // Na mapie odkrywa się tylko dział, w którym uczeń był: ani pierwszy, ani następne po medalu.
  expect(visited(topic('chemistry/bases'), p)).toBe(false)
  expect(visited(salts, { ...p, cards: { ...known('chemistry/acids', 18, 1), ...known('chemistry/bases', 16, 1) } })).toBe(false)
  expect(visited(salts, { ...p, unlocked: [salts.route] })).toBe(true)
})

test('medale rosną z utrwaleniem', () => {
  const t = topic('biology/basics')
  const need = Math.ceil(t.tasks!.length * 0.8)
  expect(mastery(t, {})).toEqual({ level: 0, missing: need, share: 0 })
  expect(mastery(t, known(t.route, need - 1, 5))).toMatchObject({ level: 0, missing: 1 })
  expect(mastery(t, known(t.route, need, 1))).toMatchObject({ level: 1, missing: need })
  expect(mastery(t, known(t.route, need, 3)).level).toBe(3)
  expect(solved(t, known(t.route, 5, 1))).toEqual({ have: 5, all: t.tasks!.length })
})
