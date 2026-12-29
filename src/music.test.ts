import { expect, test } from 'vitest'
import { loadAll, subjects } from './content'
import { beatsOf, midiOf, nameOf, nearest, parseNotes, placeOf } from './notes'
import { hasAdvanced, isAdaptive, plan } from './plan'

await loadAll()
const topics = subjects.find(s => s.id === 'music')!.topics
const steps = (text: string) => parseNotes(text).map(n => n.step)

test('nuta: nazwa, miejsce na pięciolinii i wysokość dźwięku', () => {
  expect(steps('g3 c4 e4 g4 h4 f5 a5 g6')).toEqual([-5, -2, 0, 2, 4, 8, 10, 16])
  expect(steps('g3 c4 a4 h4 c5 a6').map(midiOf)).toEqual([55, 60, 69, 71, 72, 93])
  expect(steps('g3 h3 h4 c6').map(nameOf)).toEqual(['G', 'H', 'H', 'C'])
  expect(steps('g3 h3 c4 d4 e4 f4 g5 a5 h5 a6').map(placeOf)).toEqual([
    'tuż pod 2. linią dodaną u dołu', 'tuż pod 1. linią dodaną u dołu', 'na 1. linii dodanej u dołu', 'tuż pod 1. linią', 'na 1. linii',
    'między 1. a 2. linią', 'tuż nad 5. linią', 'na 1. linii dodanej u góry', 'tuż nad 1. linią dodaną u góry', 'tuż nad 4. linią dodaną u góry',
  ])
  expect(parseNotes('g4/8 c5/2. d4.')).toEqual([{ step: 2, length: 8, dot: false }, { step: 5, length: 2, dot: true }, { step: -1, length: 4, dot: true }])
  expect(parseNotes('g4/8 c5/2. d4. e4/1').map(beatsOf)).toEqual([0.5, 3, 1.5, 4])
  expect(() => parseNotes('b4')).toThrow()
})

test('wybrana nazwa brzmi najbliżej pokazanej nuty', () => {
  const [h4, c5, g4] = steps('h4 c5 g4')
  expect(nearest('C', h4)).toBe(c5)
  expect(nearest('H', c5)).toBe(h4)
  expect(nearest('G', g4)).toBe(g4)
})

test('melodie: poprawny zapis, fragmenty po kolei, od pięciolinii do wielu linii dodanych', () => {
  const ids = topics.flatMap(t => t.phrases!.map(p => p.id))
  expect(new Set(ids).size).toBe(ids.length)
  for (const t of topics) {
    expect(plan(t.route, { cards: {}, skill: {} }, 0).map(q => q.id), t.route).toEqual(t.phrases!.map(p => p.id))
    expect(isAdaptive(t)).toBe(false)
    expect(t.tempo, t.route).toBeGreaterThan(40)
    for (const p of t.phrases!) {
      expect(parseNotes(p.notes).length, p.id).toBeGreaterThanOrEqual(4)
      expect(p.explanation, p.id).toBeTruthy()
    }
  }
  const range = (route: string) => topics.find(t => t.route === route)!.phrases!.flatMap(p => steps(p.notes))
  expect(topics[0].route).toBe('music/ode-to-joy')
  expect([Math.min(...range('music/ode-to-joy')), Math.max(...range('music/ode-to-joy'))]).toEqual([-1, 6])
  expect(Math.max(...range('music/canon'))).toBe(17)
  expect(Math.min(...range('music/new-world'))).toBe(-5)
  expect(subjects.filter(s => !hasAdvanced(s)).map(s => s.id)).toEqual(['music', 'conservation'])
})
