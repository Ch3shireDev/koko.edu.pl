import { expect, test } from 'vitest'
import { elements, subjects } from './content'
import { TABLE, drill, element, place } from './elements'

const topics = subjects.flatMap(s => s.topics).filter(t => t.elements)

test('układ okresowy: 118 pierwiastków, każdy na swoim miejscu', () => {
  expect(TABLE.length).toBe(118)
  expect(new Set(TABLE.map(e => `${e.column} ${e.row}`)).size).toBe(118)
  const at = (s: string) => place(element(s))
  expect(['H', 'He', 'Li', 'B', 'Cl', 'Ca', 'Fe', 'I', 'Hf', 'Pb', 'Og'].map(at)).toEqual([
    'grupa 1, okres 1', 'grupa 18, okres 1', 'grupa 1, okres 2', 'grupa 13, okres 2', 'grupa 17, okres 3', 'grupa 2, okres 4',
    'grupa 8, okres 4', 'grupa 17, okres 5', 'grupa 4, okres 6', 'grupa 14, okres 6', 'grupa 18, okres 7',
  ])
  expect([at('Ce'), at('Lu'), at('Th'), at('Lr')]).toEqual(['lantanowce, okres 6', 'lantanowce, okres 6', 'aktynowce, okres 7', 'aktynowce, okres 7'])
  expect(['Cl', 'Mg', 'Cu', 'Zn', 'Fe'].map(s => element(s).mass)).toEqual([35.5, 24, 64, 65, 56])
  expect(['Na', 'C', 'Cl', 'He', 'Ne', 'Fe'].map(s => element(s).valence)).toEqual([1, 4, 7, 2, 8, undefined])
})

test('dane: komplet opisów, a cecha nie zdradza nazwy', () => {
  for (const { symbol, name, fact, about } of elements) {
    expect(typeof symbol === 'string' && name && fact && about, symbol).toBeTruthy()
    expect(fact.toLowerCase(), symbol).not.toMatch(new RegExp(`(^|[^a-ząćęłńóśźż])${name}`))
  }
  expect(new Set(elements.map(e => e.fact)).size).toBe(118)
})

test('trzy działy obejmują cały układ okresowy, a rzadkie pierwiastki czekają na koniec', () => {
  expect(topics.flatMap(t => t.elements!).sort()).toEqual(elements.map(e => e.symbol).sort())
  const [easy, , hard] = topics
  expect(easy.drills!.every(d => d.level !== 2)).toBe(true)
  expect(hard.drills!.find(d => d.id === 'pierwiastek-U-nazwa')).toBeUndefined()
  expect(hard.drills!.find(d => d.id === 'pierwiastek-Am-nazwa')!.level).toBe(2)
})

test('pytania o pierwiastki: jedna poprawna odpowiedź i klawisze, którymi da się ją wpisać', () => {
  for (const d of topics.flatMap(t => t.drills!))
    for (let i = 0; i < 30; i++) {
      const q = drill(d, ((i % 3) + 1) as 1 | 2 | 3)
      const e = element(d.symbol)
      expect(q.options[q.correct], q.question).toBeTruthy()
      if (q.keys) {
        for (const c of [q.options[0], ...(q.accept ?? [])].join('')) expect(q.keys, q.question).toContain(c)
        expect(new Set(q.keys).size).toBe(q.keys.length)
      } else expect(new Set(q.options).size, q.question).toBe(4)
      // Poziom podstawowy pyta tylko o nazwę i symbol.
      if (q.level < 3) expect([e.name, e.symbol]).toContain(q.options[q.correct])
    }
})
