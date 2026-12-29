import { beforeEach, expect, test } from 'vitest'
import { handle } from './azure'
import { progress, reset, save, today } from './progress'

beforeEach(reset)
const answer = (change = {}) => handle({ type: 'answer', question: 'azure/aks-01', topic: 'azure/aks', level: 1, hit: true, combo: 1, ...change }) as any

test('odpowiedź z Azure daje punkty, kartę powtórki i poziom działu jak w lekcji', () => {
  const r = answer()
  expect(r.reward).toBeGreaterThan(0)
  expect(r.useful).toBe(true)
  expect(progress.profile).toMatchObject({ xp: r.reward, points: r.reward })
  expect(progress.cards['azure/aks-01']).toEqual({ box: 1, due: today() + 3 })
  expect(progress.skill['azure/aks']).toBeGreaterThan(0)
  expect(answer().useful).toBe(false)
})

test('seria mnoży punkty, a błąd nie daje żadnych i wraca jutro', () => {
  expect(answer({ combo: 3 }).times).toBe(2)
  const before = progress.profile.xp
  expect(answer({ hit: false, combo: 0 }).reward).toBe(0)
  expect(progress.profile.xp).toBe(before)
  expect(progress.cards['azure/aks-01'].due).toBe(today() + 1)
})

test('koniec quizu przedłuża serię dni i daje skrzynkę tylko za naukę', () => {
  expect((handle({ type: 'finish', correct: 5, total: 10, useful: 3 }) as any).chest).toBe(true)
  expect(progress.streak.count).toBe(1)
  expect((handle({ type: 'finish', correct: 10, total: 10, useful: 0 }) as any).chest).toBe(false)
  expect(progress.loot.chests).toBe(1)
})

test('reset kasuje tylko naukę z Azure', () => {
  save({ cards: { 'fr-1': { box: 1, due: 5 } } })
  const { reward } = answer()
  handle({ type: 'reset' })
  expect(Object.keys(progress.cards)).toEqual(['fr-1'])
  expect(progress.skill).toEqual({})
  expect(progress.profile.xp).toBe(reward)
})

test('błędne wiadomości niczego nie zapisują', () => {
  const bad = [{ question: 'fr-1' }, { topic: 'math/fractions' }, { level: 9 }, { hit: 'tak' }, { combo: 1e9 }, { combo: -1 }]
  for (const change of bad) expect(answer(change)).toBeNull()
  expect(handle({ type: 'finish', correct: 5, total: 1, useful: 1 })).toBeNull()
  expect(handle({ type: 'inne' })).toBeNull()
  expect(progress.cards).toEqual({})
})
