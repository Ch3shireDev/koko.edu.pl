import { beforeEach, expect, test } from 'vitest'
import { finishPhase, lastFocus } from './pomodoro'
import { progress, reset, save } from './progress'

beforeEach(reset)

test('skupienie daje punkty, serię dni i skrzynkę, a przerwa nic', () => {
  finishPhase({ phase: 'short', minutes: 25 })
  expect(progress.profile.xp).toBe(0)
  finishPhase({ phase: 'focus', minutes: 25 })
  expect(progress.profile).toMatchObject({ xp: 500, points: 500 })
  expect(progress.streak.count).toBe(1)
  expect(progress.loot.chests).toBe(1)
  expect(lastFocus).toEqual({ reward: 500, chest: true })
})

test('krótkie skupienie daje tylko punkty, a tryb spokojny nie daje skrzynek', () => {
  finishPhase({ phase: 'focus', minutes: 1 })
  expect(progress.profile.xp).toBe(20)
  expect(progress.streak.count).toBe(0)
  save({ calm: true })
  finishPhase({ phase: 'focus', minutes: 25 })
  expect(progress.loot.chests).toBe(0)
  expect(progress.streak.count).toBe(1)
})
