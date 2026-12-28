import { elements, shuffled, type Drill, type Level, type Question } from './content'

const NOBLE = [2, 10, 18, 36, 54, 86, 118]
const METALLOIDS = ['B', 'Si', 'Ge', 'As', 'Sb', 'Te', 'At']
const NONMETALS = ['H', 'C', 'N', 'O', 'F', 'P', 'S', 'Cl', 'Se', 'Br', 'I']
const GASES = ['H', 'N', 'O', 'F', 'Cl']
const LIQUIDS = ['Br', 'Hg']
/** Od tego numeru otrzymano za mało atomów, żeby znać właściwości. */
const UNKNOWN = 104

export type Element = ReturnType<typeof describe>

function describe({ symbol, name, mass, fact, about }: (typeof elements)[number], i: number) {
  const z = i + 1
  const period = NOBLE.findIndex(n => z <= n) + 1
  const n = z - (NOBLE[period - 2] ?? 0) // które miejsce w okresie
  const size = NOBLE[period - 1] - (NOBLE[period - 2] ?? 0)
  const family = size === 32 && n > 3 && n < 18 ? (period === 6 ? 'lantanowce' : 'aktynowce') : undefined
  // Okresy mają różną długość, więc koniec każdego dosuwamy do 18. grupy.
  const column = n <= (size > 18 ? 3 : 2) ? n : n + 18 - size
  const group = family ? undefined : z === 2 ? 18 : column
  const type = group === 18 ? 'gaz szlachetny' : METALLOIDS.includes(symbol) ? 'półmetal' : NONMETALS.includes(symbol) ? 'niemetal' : 'metal'
  return {
    symbol, name, fact, about, z, period, group, family, type,
    /** Zaokrąglona jak w szkolnych tablicach: do całości, tylko chlor z połówką. */
    mass: symbol === 'Cl' ? 35.5 : Math.round(mass),
    half: Math.round(mass * 2) / 2,
    /** Miejsce na rysunku. Lantanowce i aktynowce leżą w dwóch wierszach pod tablicą. */
    column: family ? n : group!, row: family ? period + 2 : period,
    state: z >= UNKNOWN ? undefined : group === 18 || GASES.includes(symbol) ? 'gaz' : LIQUIDS.includes(symbol) ? 'ciecz' : 'ciało stałe',
    valence: z === 2 ? 2 : group && (group < 3 || group > 12) ? group % 10 : undefined,
    radioactive: z === 43 || z === 61 || z > 83,
  }
}

export const TABLE = elements.map(describe)
const bySymbol = Object.fromEntries(TABLE.map(e => [e.symbol, e]))
export const element = (symbol: string): Element => bySymbol[symbol]

export const decimal = (n: number) => String(n).replace('.', ',')
export const place = (e: Element) => (e.group ? `grupa ${e.group}, okres ${e.period}` : `${e.family}, okres ${e.period}`)
export const capital = (s: string) => s[0].toUpperCase() + s.slice(1)

/** Trzy inne wartości, najpierw te z początku listy. */
const three = (right: string, wrong: string[]) => [...new Set(wrong)].filter(w => w !== right).slice(0, 3)

/** Pierwiastki, które łatwo pomylić: podobny symbol, podobna nazwa albo sąsiad. */
function similar(e: Element, pool: Element[]) {
  const score = (x: Element) =>
    (x.symbol[0] === e.symbol[0] ? 2 : 0) + (x.name[0] === e.name[0] ? 1 : 0) + (Math.abs(x.z - e.z) < 3 ? 1 : 0) + (x.group === e.group ? 1 : 0) + Math.random()
  const near = pool.filter(x => x !== e).map(x => ({ x, s: score(x) })).sort((a, b) => b.s - a.s).slice(0, 6)
  return shuffled(near).map(n => n.x)
}

/** Symbole zgadywane z polskiej nazwy, np. „Że” na żelazo. Tak mylą się uczniowie. */
function guesses(e: Element) {
  const letters = e.name.replace('ł', 'l').normalize('NFD').replace(/[^a-z]/g, '')
  return [...letters.slice(1, 4)].map(l => letters[0].toUpperCase() + l)
}

/** Układa pytanie o pierwiastek. `best` to poziom ucznia: od średniego część odpowiedzi trzeba wpisać. */
export function drill({ id, level, symbol, card, pool }: Drill, best: Level): Question {
  const e = element(symbol)
  const rivals = similar(e, pool.map(element))
  const typed = best > 1 && Math.random() < 0.5
  const names = rivals.map(x => x.name)
  const ask = (question: string, answer: string, wrong: string[], extra: Partial<Question> = {}): Question => {
    const options = extra.keys ? [answer] : shuffled([answer, ...three(answer, wrong)])
    return { id, level, element: symbol, question, options, correct: options.indexOf(answer), explanation: `**${e.symbol}** to ${e.name}. ${e.about}`, ...extra }
  }
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0']

  if (card === 'liczba') {
    const wrong = shuffled([e.z - 1, e.z + 1, e.z + 2, e.z - 2, e.z + 3, e.mass]).filter(n => n > 0).map(decimal)
    return ask(`Jaką liczbę atomową ma ${e.name} (${e.symbol})?`, decimal(e.z), wrong, typed ? { keys: digits } : {})
  }
  if (card === 'masa') {
    const wrong = shuffled([e.mass - 1, e.mass + 1, e.mass + 2, e.mass + 3, e.z, e.z * 2, ...rivals.map(x => x.mass).filter(m => Math.abs(m - e.mass) < 12)]).filter(n => n > 0).map(decimal)
    return ask(`Jaką masę atomową ma w przybliżeniu ${e.name} (${e.symbol})?`, decimal(e.mass), wrong, typed ? { keys: digits, accept: [decimal(e.half)] } : {})
  }
  if (card === 'miejsce') {
    const kind = Math.floor(Math.random() * (e.group ? 3 : 2))
    if (kind === 0) return ask(`Który to pierwiastek? ${e.fact}`, e.name, names)
    if (kind === 1) {
      const next = TABLE.filter(x => x !== e && Math.abs(x.row - e.row) < 2 && Math.abs(x.column - e.column) < 2).map(x => x.name)
      return ask('Który pierwiastek leży w zaznaczonym miejscu?', e.name, [...shuffled(next), ...names], { place: true })
    }
    const wrong = TABLE.filter(x => x.group && Math.abs(x.group - e.group!) < 3 && Math.abs(x.period - e.period) < 2).map(place)
    return ask(`Gdzie w układzie okresowym leży ${e.name} (${e.symbol})?`, place(e), [...shuffled(wrong), ...rivals.filter(x => x.group).map(place)])
  }
  if (typed) {
    const letters = [...e.symbol, ...rivals.flatMap(x => [...x.symbol]), ...guesses(e).join('')]
    return ask(`Wpisz symbol pierwiastka: ${e.name}`, e.symbol, [], { level: Math.max(level, 2) as Level, keys: [...new Set(letters)].slice(0, 8).sort() })
  }
  return Math.random() < 0.5
    ? ask(`Jaki pierwiastek ma symbol ${e.symbol}?`, e.name, names)
    : ask(`Jaki symbol ma ${e.name}?`, e.symbol, shuffled([...rivals.slice(0, 3).map(x => x.symbol), ...guesses(e)]))
}
