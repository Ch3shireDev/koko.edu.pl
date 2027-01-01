import { expect, test } from 'vitest'
import { flaw, smooth, type Point } from './figure'

/** Punkty wzdłuż krzywych Béziera. */
const walk = (c: Point[]) => Array.from({ length: (c.length - 1) / 3 }, (_, k) => c.slice(3 * k, 3 * k + 4)).flatMap(p =>
  Array.from({ length: 21 }, (_, i) => i / 20).map(t => [0, 1].map(a =>
    p[0][a] * (1 - t) ** 3 + 3 * p[1][a] * t * (1 - t) ** 2 + 3 * p[2][a] * t ** 2 * (1 - t) + p[3][a] * t ** 3)))

test('gładka krzywa przechodzi przez punkty, trzyma płaskie odcinki i nie przebija szczytu', () => {
  const points: Point[] = [[0, 30], [2, 30], [2.7, 44], [3.6, 94], [4, 100], [4.9, 62], [6, 10], [8, 10]]
  const curve = smooth(points)
  expect(curve.filter((_, i) => i % 3 === 0)).toEqual(points)
  const all = walk(curve)
  expect(Math.max(...all.map(p => p[1]))).toBeCloseTo(100)
  expect(Math.min(...all.map(p => p[1]))).toBeCloseTo(10)
  for (const [x, y] of all) if (x <= 2) expect(y).toBeCloseTo(30)
  const rising = all.filter(([x]) => x <= 4).map(p => p[1])
  expect(rising.every((y, i) => !i || y >= rising[i - 1] - 1e-9)).toBe(true)
})

test('punkty na prostej dają prostą', () => {
  for (const [x, y] of walk(smooth([[0, 0], [1, 2], [4, 8]]))) expect(y).toBeCloseTo(2 * x)
})

test('krzywa musi iść w prawo', () => {
  const figure = (curve: Point[]) => flaw({ alt: 'Opis rysunku do testu', box: [0, 0, 9, 9], draw: [{ curve }] })
  expect(figure([[0, 0], [1, 1], [2, 3]])).toBeUndefined()
  expect(figure([[0, 0], [1, 1], [1, 3]])).toContain('x musi rosnąć')
})
