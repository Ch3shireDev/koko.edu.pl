import katex from 'katex'
import { expect, test } from 'vitest'
import { files, generate, narrow, loadAll, subjects, toQuestion, type Generator, type Question } from './content'
import { evaluate } from './expr'
import { flaw } from './figure'
import { visibleLength } from './length'

await loadAll()

const topics = subjects.flatMap(s => s.topics)

function check(q: Question) {
  expect(q.options.length, q.id).toBeGreaterThanOrEqual(2)
  expect(new Set(q.options).size, `${q.id}: powtórzona odpowiedź`).toBe(q.options.length)
  expect(q.options[q.correct], q.id).toBeTruthy()
  if (q.material?.figure) expect(flaw(q.material.figure), `${q.id}: rysunek w materiale`).toBeUndefined()
  if (q.figure) expect(flaw(q.figure), `${q.id}: rysunek`).toBeUndefined()
  for (const text of [q.question, q.explanation, ...q.options, ...(q.parts?.flat() ?? []), ...(q.material ? [q.material.text] : [])]) {
    expect(typeof text, `${q.id}: tekst w cudzysłowie`).toBe('string')
    expect(text.trim(), q.id).not.toBe('')
    expect(text.split('```').length % 2, `${q.id}: niedomknięty blok kodu`).toBe(1)
    expect(text.split('$').length % 2, `${q.id}: niedomknięty $`).toBe(1)
    expect(text, `${q.id}: HTML lub stary zapis wzoru`).not.toMatch(/\\\(|&\w+;|<\/?(b|br|strong|span)\b/)
    for (const [, tex] of text.matchAll(/\$([^$]+)\$/g)) katex.renderToString(tex, { throwOnError: true, strict: 'error' })
  }
}

test('każdy plik yml jest podpięty do przedmiotu', () => {
  expect(topics.length + subjects.length + 2).toBe(Object.keys(files).length)
  for (const s of subjects) {
    expect(s.title && s.color && s.icon, s.id).toBeTruthy()
    for (const p of s.stages.flatMap(x => x.planned)) expect(p.title && p.description, `${s.id}: ${p.title}`).toBeTruthy()
  }
  for (const t of topics) expect(t.title && t.description && t.icon && (t.tasks || t.generators || t.elements || t.puzzles || t.phrases), t.route).toBeTruthy()
})

test('zadania są poprawnie zapisane, bez powtórzonych id i pytań', () => {
  const tasks = topics.flatMap(t => t.tasks ?? [])
  const all = [...tasks, ...topics.flatMap(t => t.generators ?? [])]
  const repeated = (list: string[]) => list.filter((x, i) => list.indexOf(x) !== i)
  expect(repeated(all.map(t => t.id)), 'powtórzone id').toEqual([])
  expect(repeated(all.map(t => t.question + JSON.stringify([t.figure, 'material' in t && t.material, 'board' in t && t.board]))), 'to samo pytanie dwa razy').toEqual([])
  for (const t of tasks) {
    // Przy wyniku partii szachów są tylko trzy możliwości.
    if (t.order) {
      expect(t.order.length, t.id).toBeGreaterThanOrEqual(3)
      expect(new Set(t.order).size, `${t.id}: powtórzony element`).toBe(t.order.length)
      for (const item of t.order) check({ ...toQuestion(t), options: [item, 'błąd'] })
      for (let i = 0; i < 50; i++) {
        const { tiles } = toQuestion(t)
        expect([...tiles!].sort(), t.id).toEqual([...t.order].sort())
        expect(tiles, `${t.id}: gotowe rozwiązanie`).not.toEqual(t.order)
      }
    } else if (t.reason) {
      // Długość nie może zdradzać żadnej z dwóch części.
      expect([t.wrong.length, t.reason.wrong.length], t.id).toEqual([1, 2])
      for (const { answer, wrong } of [t, t.reason]) {
        expect(new Set([answer, ...wrong]).size, `${t.id}: powtórzona odpowiedź`).toBe(wrong.length + 1)
        expect(visibleLength(answer), `${t.id}: za długa odpowiedź`).toBeLessThanOrEqual(1.35 * Math.max(...wrong.map(visibleLength)))
      }
    } else if (typeof t.answer !== 'boolean') expect(t.wrong?.length, t.id).toBe(t.board && /wynik/.test(t.question) ? 2 : 3)
    expect([1, 2, 3], t.id).toContain(t.level)
    check(toQuestion(t))
  }
})

/** Wszystkie zestawy liczb, jakie może wylosować generator. */
function everyDraw(g: Generator) {
  let draws: Record<string, number | string>[] = g.variants ?? [{}]
  for (const [name, [min, max]] of Object.entries(g.params))
    draws = draws.flatMap(d => Array.from({ length: max - min + 1 }, (_, i) => ({ ...d, [name]: min + i })))
  return draws.filter(d => !g.require || evaluate(g.require, d) !== 0)
}

/** Jak często poprawna odpowiedź jest najdłuższa lub najkrótsza. Remis liczy się ułamkiem, więc los daje 25%. */
function lengthShare(all: { answer: string; wrong: string[] }[], extreme: (...n: number[]) => number) {
  const hits = all.map(({ answer, wrong }) => {
    const lengths = [answer, ...wrong].map(visibleLength)
    const top = extreme(...lengths)
    return lengths[0] === top ? 1 / lengths.filter(n => n === top).length : 0
  })
  return hits.reduce((a, b) => a + b, 0) / hits.length
}

test('długość nie zdradza poprawnej odpowiedzi', () => {
  const choices = subjects.flatMap(s =>
    s.topics.flatMap(t => [...(t.tasks ?? []), ...(t.examples ?? []).map(e => ({ id: `${t.route}: ${e.title}`, ...e.try }))])
      .filter(q => typeof q.answer === 'string' && !('reason' in q))
      .map(q => ({ subject: s.id, id: q.id, answer: q.answer as string, wrong: q.wrong! })),
  )
  const long = choices.filter(q => Math.max(...[q.answer, ...q.wrong].map(visibleLength)) >= 20)
  for (const [name, group] of Object.entries({ wszystkie: choices, opisowe: long })) {
    expect(lengthShare(group, Math.max), `${name}: najdłuższa`).toBeGreaterThan(0.2)
    expect(lengthShare(group, Math.max), `${name}: najdłuższa`).toBeLessThan(0.3)
    expect(lengthShare(group, Math.min), `${name}: najkrótsza`).toBeLessThan(0.3)
  }
  // W muzyce nie ma odpowiedzi do wyboru.
  for (const s of subjects.filter(s => choices.some(q => q.subject === s.id))) expect(lengthShare(choices.filter(q => q.subject === s.id), Math.max), s.id).toBeLessThan(0.35)
  for (const q of long)
    expect(visibleLength(q.answer), `${q.id}: za długa odpowiedź`).toBeLessThanOrEqual(1.35 * Math.max(...q.wrong.map(visibleLength)))
})

test('przykłady: poprawne wzory, kroki i luka', () => {
  for (const t of topics)
    for (const e of t.examples ?? []) {
      const id = `${t.route}: ${e.title}`
      check({ ...toQuestion({ id, level: 2, question: e.try.problem, ...e.try }), id })
      expect(e.try.wrong.length, id).toBe(3)
      const ids = [...(t.tasks ?? []), ...(t.generators ?? [])].map(x => x.id)
      for (const x of e.for ?? []) expect(ids, `${id}: for`).toContain(x)
      expect(e.steps.length, id).toBeGreaterThan(1)
      if (e.figure) expect(flaw(e.figure), `${id}: rysunek`).toBeUndefined()
      expect(e.try.steps.at(-1), id).toContain('\\boxed{?}')
      for (const text of [e.title, e.problem, ...e.steps, ...e.try.steps])
        check({ id, level: 2, question: text, explanation: text, options: ['a', 'b'], correct: 0 })
    }
})

test('generatory dają 4 różne odpowiedzi dla każdego losowania', { timeout: 30_000 }, () => {
  for (const g of topics.flatMap(t => t.generators ?? [])) {
    for (const draw of everyDraw(g)) {
      const q = generate(g, draw)
      const bad = q.figure && flaw(q.figure)
      if (bad) throw new Error(`${g.id}: rysunek ${bad}`)
      // Bez expect() w pętli: zestawów jest ponad 200 tysięcy, a expect jest kilka razy wolniejszy od losowania.
      if (new Set(q.options).size !== 4) throw new Error(`${g.id}: powtórzona odpowiedź: ${q.question}`)
      if (/NaN|Infinity|\d\.\d{3}|undefined/.test([q.question, q.explanation, ...q.options].join())) throw new Error(`${g.id}: zły wynik: ${q.question}`)
    }
    for (const level of [1, 2, 3] as const) {
      const easy = narrow(g, level)
      for (const [name, [min, max]] of Object.entries(easy.params)) {
        expect(max, `${g.id} ${name}`).toBeGreaterThanOrEqual(min)
        expect(min >= g.params[name][0] && max <= g.params[name][1], `${g.id} ${name}`).toBe(true)
      }
      expect(everyDraw(easy).length, `${g.id}: na poziomie ${level} nic nie spełnia require`).toBeGreaterThan(0)
      check(generate(easy))
    }
  }
})

test('wygenerowane równanie ma podane rozwiązanie', () => {
  for (const g of topics.find(t => t.route === 'math/linear-equations')!.generators!)
    for (let i = 0; i < 100; i++) {
      const q = generate(g)
      const x = Number(q.options[q.correct].match(/-?\d+/)![0])
      const [left, right] = q.question.match(/\$(.+)\$/)![1].replace(/(\d)(?=[x(])/g, '$1*').split('=').map(side => evaluate(side, { x }))
      expect(left, q.question).toBe(right)
    }
})

test('wyrażenia', () => {
  expect(evaluate('2*(a - 3) - -b/2', { a: 5, b: 4 })).toBe(6)
  expect(() => evaluate('a + z', { a: 1 })).toThrow()
  expect(() => evaluate('2 3', {})).toThrow()
})
