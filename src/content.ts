import { evaluate } from './expr'
import { resolve, type Figure } from './figure'

export type Level = 1 | 2 | 3

/** Opis doświadczenia, tabela lub wykres. Zadania działu z tym samym materiałem idą po kolei. */
export type Material = { text: string; figure?: Figure }

export type Task = { id: string; level: Level; label?: string; material?: Material; question: string; figure?: Figure; board?: string; explanation: string } & (
  /** Z `reason` uczeń wybiera osobno odpowiedź i jej uzasadnienie. */
  | { answer: string; wrong: string[]; reason?: { answer: string; wrong: string[] }; order?: undefined }
  | { answer: boolean; wrong?: undefined; reason?: undefined; order?: undefined }
  /** Elementy do ułożenia, zapisane w poprawnej kolejności. `code` to wiersze programu z wcięciami. */
  | { order: string[]; code?: boolean; answer?: undefined; wrong?: undefined; reason?: undefined }
)

export type Generator = {
  id: string
  params: Record<string, [min: number, max: number]>
  variants?: Record<string, string>[]
  /** Losuj ponownie, dopóki wyrażenie jest równe 0. */
  require?: string
  compute?: Record<string, string>
  question: string
  figure?: Figure
  answer: string
  wrong: string[]
  option: string
  explanation: string
}

/** Końcówka szachowa do rozegrania. `fen` to pozycja, `moves` ruchy obu stron w zapisie UCI, a `solution` to samo po polsku.
 * `replies` ma dla każdego ruchu ucznia listę złych ruchów: `zły ruch=dalszy ciąg po przecinku=skutek`. */
export type Puzzle = { id: string; level: Level; fen: string; moves: string; solution: string; replies: string[] }

/** Fragment melodii do odczytania z pięciolinii. Zapis `notes` opisuje `parseNotes()` w src/notes.ts. */
export type Phrase = { id: string; level: Level; notes: string; explanation: string }

/** Rzecz do zapamiętania o pierwiastku, z osobnym terminem powtórki. Pytanie układa `drill()` w src/elements.ts. */
export type Drill = { id: string; level: Level; symbol: string; card: 'nazwa' | 'liczba' | 'masa' | 'miejsce'; pool: string[] }

/** Rozwiązany przykład, a po nim podobny z luką do uzupełnienia. */
export type Example = {
  title: string
  /** Id zadań i generatorów, po których błędzie przykład się przypomina. Bez tego jest tylko we Wprowadzeniu. */
  for?: string[]
  problem: string
  figure?: Figure
  steps: string[]
  try: { problem: string; figure?: Figure; steps: string[]; answer: string; wrong: string[]; explanation: string }
}

type Result = { emoji: string; title: string; text: string }
export type Results = Record<'perfect' | 'great' | 'good' | 'poor', Result>

export type Topic = {
  route: string
  title: string
  description: string
  icon: string
  /** Działy tego samego przedmiotu, które odblokowują ten. */
  requires?: string[]
  /** Arkusz: wszystkie zadania raz, po kolei, bez dogrywki i bez powtórek z innych działów. */
  exam?: boolean
  results?: Results
  /** Liczba przykładów, znana już ze spisu. */
  intro?: number
  examples?: Example[]
  tasks?: Task[]
  generators?: Generator[]
  /** Dział o pierwiastkach: ich symbole i rzeczy, o które pytamy. */
  elements?: string[]
  cards?: Drill['card'][]
  drills?: Drill[]
  puzzles?: Puzzle[]
  /** Melodia podzielona na fragmenty. Idą po kolei, bez powtórek z innych działów w środku. */
  phrases?: Phrase[]
  /** Tempo melodii: ćwierćnuty na minutę. */
  tempo?: number
}

export type Subject = {
  id: string
  title: string
  color: string
  icon: string
  /** Gotowe działy ze wszystkich etapów. */
  topics: Topic[]
  /** Program szkolny. `planned` to działy, które dopiero powstaną. */
  stages: { name: string; advanced?: boolean; topics: Topic[]; planned: { title: string; description: string }[] }[]
}

/** Zadanie gotowe do pokazania, z ustaloną kolejnością odpowiedzi. */
export type Question = {
  id: string
  material?: Material
  question: string
  figure?: Figure
  options: string[]
  correct: number
  explanation: string
  level: Level
  /** Dopisek nad zadaniem, np. skąd pochodzi powtórka. */
  label?: string
  /** Klawisze do wpisania odpowiedzi. Zastępują odpowiedzi do wyboru. */
  keys?: string[]
  /** Inne poprawne zapisy wpisanej odpowiedzi. */
  accept?: string[]
  /** Elementy do ułożenia: `order` we właściwej kolejności, `tiles` potasowane. Odpowiedź to elementy połączone znakiem nowej linii. */
  order?: string[]
  tiles?: string[]
  code?: boolean
  /** Odpowiedzi i uzasadnienia do wyboru. Wynik to oba wybory połączone znakiem nowej linii. */
  parts?: string[][]
  /** Pozycja na szachownicy (FEN). Z `moves` uczeń odpowiada, wykonując ruchy. */
  board?: string
  moves?: string[]
  replies?: string[]
  /** Nuty, których nazwy uczeń po kolei wybiera. */
  notes?: string
  tempo?: number
  /** Symbol pierwiastka, którego kartę pokazujemy po odpowiedzi. */
  element?: string
  /** Pytanie pokazuje miejsce pierwiastka w układzie okresowym. */
  place?: boolean
}

/** Spis treści (`outline` w vite.config.ts): działy oraz id i poziomy zadań. */
export const files = import.meta.glob<any>('../content/**/*.yml', { eager: true, import: 'default', query: '?outline' })
const full = import.meta.glob<any>(['../content/*/*.yml', '!**/subject.yml'], { import: 'default' })

export const elements: { symbol: string; name: string; mass: number; fact: string; about: string }[] = files['../content/elements.yml']

/** Nazwy są na poziomie podstawowym, reszta na zaawansowanym. Lantanowce, aktynowce i pierwiastki sztuczne czekają na koniec. */
const drills = ({ elements: pool, cards }: Topic): Drill[] | undefined =>
  pool?.flatMap(symbol => cards!.map(card => {
    const z = elements.findIndex(e => e.symbol === symbol) + 1
    const rare = (z > 57 && z < 72) || z > 88
    return { id: `pierwiastek-${symbol}-${card}`, level: card !== 'nazwa' ? 3 : rare ? 2 : 1, symbol, card, pool }
  }))

export const subjects: Subject[] = ['math', 'physics', 'chemistry', 'biology', 'informatics', 'chess', 'music', 'conservation'].map(id => {
  const subject = files[`../content/${id}/subject.yml`]
  // W yml nazwa pliku to gotowy dział, a obiekt z tytułem to dział do napisania.
  const stages: Subject['stages'] = subject.stages.map(({ topics, ...stage }: { name: string; advanced?: boolean; topics: any[] }) => ({
    ...stage,
    topics: topics.filter(t => typeof t === 'string').map(t => {
      const topic = files[`../content/${id}/${t}.yml`]
      return { ...topic, route: `${id}/${t}`, drills: drills(topic) }
    }),
    planned: topics.filter(t => typeof t !== 'string'),
  }))
  return { ...subject, id, stages, topics: stages.flatMap(s => s.topics) }
})

const loading: Record<string, Promise<void>> = {}
const loaded = new Set<string>()
export const isLoaded = (subject: string) => loaded.has(subject)

/** Wczytuje zadania przedmiotu do obiektów ze spisu. Do tego czasu znamy tylko ich id i poziomy. */
export const load = (subject: string) => (loading[subject] ??= Promise.all(
  subjects.find(s => s.id === subject)!.topics.map(async topic => {
    const { tasks, generators, puzzles, phrases, ...rest } = await full[`../content/${topic.route}.yml`]()
    Object.assign(topic, rest)
    tasks?.forEach((t: Task, i: number) => Object.assign(topic.tasks![i], t))
    generators?.forEach((g: Generator, i: number) => Object.assign(topic.generators![i], g))
    puzzles?.forEach((p: Puzzle, i: number) => Object.assign(topic.puzzles![i], p))
    phrases?.forEach((p: Phrase, i: number) => Object.assign(topic.phrases![i], p))
  }),
).then(() => { loaded.add(subject) }))
export const loadAll = () => Promise.all(subjects.map(s => load(s.id)))

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary'
export type Collectible = { id: string; rarity: Rarity; icon: string; title: string; text: string }

export const collectibles: Collectible[] = files['../content/cards.yml']

export function shuffled<T>(items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)]

export function puzzle({ id, level, fen, moves, solution, replies }: Puzzle): Question {
  const mate = solution.endsWith('#') && Math.ceil(moves.split(' ').length / 2)
  const goal = !mate ? 'Znajdź najlepszy ruch.' : mate === 1 ? 'Daj mata jednym ruchem.' : `Daj mata w ${mate} ruchach.`
  const question = `${fen.includes(' w ') ? 'Białe' : 'Czarne'} mają ruch. ${goal}`
  return { id, level, question, board: fen, moves: moves.split(' '), replies, options: ['rozwiązane', 'błąd'], correct: 0, explanation: `Rozwiązanie: ${solution}` }
}

export const phrase = ({ id, level, notes, explanation }: Phrase, { title, tempo }: Topic): Question =>
  ({ id, level, label: title, notes, tempo, question: 'Zagraj melodię na klawiszach', options: ['przeczytane', 'błąd'], correct: 0, explanation })

export function toQuestion(task: Task): Question {
  const { material } = task
  return { ...(material && { material }), ...arrange(task) }
}

function arrange(task: Task): Question {
  const { id, level, label, question, figure, board, explanation, answer, wrong, reason } = task
  if (task.order) {
    const { order, code } = task
    let tiles = shuffled(order)
    while (tiles.every((t, i) => t === order[i])) tiles = shuffled(order)
    return { id, level, label, question, figure, explanation, order, tiles, ...(code && { code }), options: [order.join('\n'), 'błąd'], correct: 0 }
  }
  if (typeof answer === 'boolean')
    return { id, level, label, question, figure, ...(board && { board }), explanation, options: ['Prawda', 'Fałsz'], correct: answer ? 0 : 1 }
  if (reason) {
    const parts = [shuffled([answer!, ...wrong!]), shuffled([reason.answer, ...reason.wrong])]
    return { id, level, label, question, figure, explanation, parts, options: [`${answer}\n${reason.answer}`, 'błąd'], correct: 0 }
  }
  const options = shuffled([answer!, ...wrong!])
  return { id, level, label, question, figure, ...(board && { board }), explanation, options, correct: options.indexOf(answer!) }
}

/** To samo zadanie to ten sam tekst i ten sam rysunek. */
export const same = (a: Question, b: Question) => a.question === b.question && (!a.place || a.element === b.element) && a.board === b.board && a.notes === b.notes && a.material?.text === b.material?.text && JSON.stringify(a.figure) === JSON.stringify(b.figure)

type Vars = Record<string, number | string>

function roll(g: Generator): Vars {
  const vars: Vars = {}
  do {
    Object.assign(vars, g.variants && pick(g.variants))
    for (const [name, [min, max]] of Object.entries(g.params))
      vars[name] = min + Math.floor(Math.random() * (max - min + 1))
  } while (g.require && evaluate(g.require, vars) === 0)
  return vars
}

/** Trudność generatora to zakres liczb: łatwe są małe i dodatnie, trudne omijają najmniejsze. */
export function narrow(g: Generator, level: Level): Generator {
  const range = ([min, max]: [number, number]): [number, number] => {
    if (min < 0 && max > 0) return level === 1 ? [1, Math.ceil(max / 2)] : level === 2 ? [1, max] : [min, max]
    const part = (share: number) => min + Math.floor((max - min) * share)
    return level === 1 ? [min, part(0.4)] : level === 2 ? [min, part(0.7)] : [part(0.3), max]
  }
  return { ...g, params: Object.fromEntries(Object.entries(g.params).map(([name, r]) => [name, range(r)])) }
}

export function generate(g: Generator, vars = roll(g), level: Level = 2): Question {
  for (const [name, expr] of Object.entries(g.compute ?? {})) vars[name] = evaluate(expr, vars)

  const fill = (text: string, extra = {}) =>
    text.replace(/<(\w+)>/g, (_, name) => {
      const v = { ...vars, ...extra }[name as string]
      if (v === undefined) throw new Error(`${g.id}: nieznane <${name}>`)
      return String(v)
    })
  const answer = evaluate(g.answer, vars)
  const wrong = [...new Set(g.wrong.map(e => evaluate(e, vars)))].filter(v => v !== answer)
  const option = (value: number) => fill(g.option, { value })
  return toQuestion({
    id: g.id,
    level,
    question: fill(g.question),
    figure: g.figure && resolve(g.figure, vars, fill),
    explanation: fill(g.explanation),
    answer: option(answer),
    wrong: shuffled(wrong).slice(0, 3).map(option),
  })
}
