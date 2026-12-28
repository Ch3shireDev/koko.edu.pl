import { expect, test } from 'vitest'
import { extendStreak, maxFreezes, type Profile } from './progress'
import { FREEZE_LEVEL, ITEMS, SLOTS, buy, earn, levelOf, toggle, xpFor } from './shop'

const poor: Profile = { xp: 0, points: 0, owned: [], wear: {}, name: '' }

test('poziomy: progi rosną, a wydawanie nie obniża poziomu', () => {
  expect([0, 1499, 1500, 4499, 4500].map(levelOf)).toEqual([1, 1, 2, 2, 3])
  for (let l = 1; l < 30; l++) expect(levelOf(xpFor(l))).toBe(l)
  const rich = earn(poor, 5000)
  const after = buy(rich, ITEMS.find(i => i.id === 'cap')!)
  expect(after).toMatchObject({ xp: 5000, points: 3500, owned: ['cap'], wear: { hat: 'cap' } })
})

test('sklep: potrzebne są punkty i poziom, nie da się kupić dwa razy', () => {
  const crown = ITEMS.find(i => i.id === 'crown')!
  expect(buy(poor, ITEMS[0])).toBe(poor)
  expect(buy({ ...poor, points: 99_999 }, crown).owned).toEqual([])
  const once = buy(earn(poor, 99_999), crown)
  expect(buy(once, crown)).toBe(once)
  expect(toggle(once, crown).wear).toEqual({})
  expect(toggle(toggle(once, crown), crown).wear).toEqual({ hat: 'crown' })
  expect(toggle(poor, crown)).toBe(poor)
  // Rzecz kupiona, zanim podniesiono jej poziom, nadal działa.
  expect(toggle({ ...poor, owned: ['black'] }, ITEMS.find(i => i.id === 'black')!).wear).toEqual({ pet: 'black' })
})

test('rzeczy: unikalne, każda grupa niepusta, coś taniego na start', () => {
  expect(new Set(ITEMS.map(i => i.id)).size).toBe(ITEMS.length)
  for (const slot of Object.keys(SLOTS)) expect(ITEMS.some(i => i.slot === slot), slot).toBe(true)
  expect(ITEMS.some(i => i.level === 1 && i.price <= 1000)).toBe(true)
  // Nowy pupil na każdym poziomie od drugiego.
  expect(ITEMS.filter(i => i.slot === 'pet').map(i => i.level)).toEqual([2, 3, 4, 5, 6])
})

test('trzecie zamrożenie od poziomu z umiejętnością', () => {
  expect(maxFreezes(xpFor(FREEZE_LEVEL) - 1)).toBe(2)
  const s = { count: 20, last: 10, freezes: 2, record: 20 }
  expect(extendStreak(s, 11, maxFreezes(xpFor(FREEZE_LEVEL))).freezes).toBe(3)
  expect(extendStreak(s, 11, 2).freezes).toBe(2)
})
