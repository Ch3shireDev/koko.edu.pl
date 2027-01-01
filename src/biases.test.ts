import { beforeEach, expect, test } from 'vitest'
import { answerBias } from './biases'
import { progress, reset, today } from './progress'
import { moduleKnown } from './rewards'

beforeEach(reset)
const answer = (change = {}) => answerBias({ question: 'biases/fast-01', topic: 'biases/szybkie-myslenie', level: 1, hit: true, combo: 1, retry: false, ...change })

test('odpowiedź daje punkty, kartę powtórki i poziom działu', () => {
  const r = answer()
  expect(r.points).toBeGreaterThan(0)
  expect(r.useful).toBe(true)
  expect(progress.profile).toMatchObject({ xp: r.points, points: r.points })
  expect(progress.cards['biases/fast-01']).toEqual({ box: 1, due: today() + 3 })
  expect(moduleKnown('biases')).toBe(1)
  expect(moduleKnown('azure')).toBe(0)
})

test('dogrywka daje stałe punkty i nie rusza powtórek', () => {
  answer({ hit: false, combo: 0 })
  const { cards, skill } = progress
  expect(answer({ retry: true })).toEqual({ points: 50, useful: false })
  expect(progress.cards).toBe(cards)
  expect(progress.skill).toBe(skill)
  expect(progress.profile.xp).toBe(50)
})
