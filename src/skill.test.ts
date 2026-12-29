import { expect, test } from 'vitest'
import { loadAll, subjects, toQuestion, type Question } from './content'
import { readingTime } from './Examples'
import { choose, skillIn } from './plan'
import { progress, review, type Card } from './progress'
import { TARGET, bestLevel, chance, multiplier, points, train } from './skill'

await loadAll()

// Testy sprawdzają pełny zakres; poziom podstawowy ma własny test.
progress.advanced = subjects.map(s => s.id)

test('poziom rośnie po trafieniu, spada po błędzie i trzyma się granic', () => {
  expect(chance(0, 1)).toBeCloseTo(TARGET, 1)
  expect(train(0, 1, true)).toBeGreaterThan(0)
  expect(train(0, 1, false)).toBeLessThan(0)
  expect(train(0, 3, true)).toBeGreaterThan(train(0, 1, true))
  let s = 0
  for (let i = 0; i < 500; i++) s = train(s, 3, true)
  expect(s).toBeLessThanOrEqual(4)
  expect([bestLevel(-2), bestLevel(0), bestLevel(1), bestLevel(2)]).toEqual([1, 1, 2, 3])
})

test('punkty: banalne zadanie daje mało, trudne więcej, combo ma limit', () => {
  for (let s = -4; s <= 4; s += 0.1) for (let combo = 1; combo < 15; combo++) expect(Number.isInteger(points(s, 2, combo))).toBe(true)
  expect(points(0, 1, 1)).toBeCloseTo(100, -1)
  expect(points(4, 1, 1)).toBeLessThan(30)
  expect(points(0, 3, 1)).toBeGreaterThan(200)
  expect([0, 1, 2, 3, 5, 6, 50].map(multiplier)).toEqual([1, 1, 1, 2, 2, 3, 3])
  expect(points(0, 1, 3)).toBe(2 * points(0, 1, 1))
  expect(points(0, 1, 50)).toBe(3 * points(0, 1, 1))
})

test('czas na wyjaśnienie: po błędzie dłuższy, zawsze w granicach', () => {
  for (const text of ['Krótko.', 'a'.repeat(120), 'a'.repeat(900)]) {
    expect(readingTime(text, false)).toBeGreaterThan(readingTime(text, true))
    expect(readingTime(text, false)).toBeLessThanOrEqual(5000)
    expect(readingTime(text, true)).toBeLessThanOrEqual(2000)
  }
})

test('nowy dział dziedziczy połowę poziomu z przedmiotu', () => {
  expect(skillIn('math/areas', {})).toBe(0)
  expect(skillIn('math/areas', { 'math/powers': 2, 'math/fractions': 1, 'physics/heat': -3 })).toBe(0.75)
})

/** Uczeń o prawdziwym poziomie `ability` robi lekcje; zwraca trafność po rozgrzewce i średnią trudność. */
function simulate(route: string, ability: number) {
  const topic = subjects.flatMap(s => s.topics).find(t => t.route === route)!
  let hits = 0, levels = 0, n = 0
  for (let run = 0; run < 150; run++) {
    const state = { cards: {} as Record<string, Card>, skill: {} as Record<string, number> }
    for (let day = 0; day < 4; day++) {
      const used: Question[] = []
      for (let i = 0; i < 10; i++) {
        const q = choose(topic, state, day, used)
        const hit = Math.random() < chance(ability, q.level)
        if (day > 0) { hits += +hit; levels += q.level; n++ }
        state.skill[route] = train(skillIn(route, state.skill), q.level, hit)
        state.cards[q.id] = review(state.cards[q.id], hit, day)
        used.push(q)
      }
    }
  }
  // Wynik zbiorczy ze 150 uczniów, więc losowość nie psuje testu.
  return { rate: hits / n, level: levels / n }
}

test('symulacja: różni uczniowie trafiają około 80%, a lepsi dostają trudniejsze zadania', { timeout: 30_000 }, () => {
  for (const route of ['math/percentages', 'math/linear-equations', 'physics/electricity']) {
    const [weak, middle, strong] = [0, 1, 2].map(a => simulate(route, a))
    for (const s of [weak, middle, strong]) {
      expect(s.rate, `${route} ${JSON.stringify({ weak, middle, strong })}`).toBeGreaterThan(0.7)
      expect(s.rate, `${route} ${JSON.stringify({ weak, middle, strong })}`).toBeLessThan(0.9)
    }
    expect(strong.level).toBeGreaterThan(middle.level)
    expect(middle.level).toBeGreaterThan(weak.level)
  }
})

test('zadania z tym samym materiałem idą po kolei', () => {
  const topic = subjects.flatMap(s => s.topics).find(t => t.route === 'biology/animal-physiology')!
  const first = topic.tasks!.find(t => t.material)!
  const group = topic.tasks!.filter(t => t.material?.text === first.material!.text)
  const used = [toQuestion(first)]
  while (used.length < group.length) used.push(choose(topic, { cards: {}, skill: {} }, 0, used))
  expect(group.length).toBeGreaterThan(1)
  expect(used.map(q => q.id).sort()).toEqual(group.map(t => t.id).sort())
  expect(choose(topic, { cards: {}, skill: {} }, 0, used).material?.text).not.toBe(first.material!.text)
})

test('w lekcji nie ma dwóch takich samych zadań, a generator nie wraca pod rząd', { timeout: 30_000 }, () => {
  for (const topic of subjects.flatMap(s => s.topics).filter(t => !t.phrases))
    for (const level of [-3, 0, 1, 3])
      for (const known of [false, true])
        for (let run = 0; run < 20; run++) {
          // Najgorszy przypadek: wszystko umiane, więc lekcję wypełniają głównie generatory.
          const ids = [...(topic.tasks ?? []), ...(topic.generators ?? []), ...(topic.drills ?? []), ...(topic.puzzles ?? [])].map(t => t.id)
          const cards = Object.fromEntries(known ? ids.map(id => [id, { box: 1, due: 9 }]) : [])
          const used: Question[] = []
          for (let i = 0; i < 10; i++) used.push(choose(topic, { cards, skill: { [topic.route]: level } }, 0, used))
          expect(new Set(used.map(q => q.question + JSON.stringify(q.figure) + (q.place ? q.element : '') + q.board)).size, topic.route).toBe(10)
          expect(used.some((q, i) => i > 0 && q.id === used[i - 1].id), topic.route).toBe(false)
          // Ten sam rachunek najwyżej dwa razy, gdy dział ma dość zwykłych zadań.
          if (known && (topic.tasks?.length ?? 0) >= 10) expect(Math.max(...used.map(q => used.filter(u => u.id === q.id).length)), topic.route).toBeLessThanOrEqual(2)
        }
})
