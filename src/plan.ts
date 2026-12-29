import { generate, narrow, phrase, puzzle, same, shuffled, subjects, toQuestion, type Generator, type Question, type Task, type Topic, type Drill, type Phrase, type Puzzle, type Subject } from './content'
import { drill } from './elements'
import { progress, type Card, type Progress } from './progress'
import { TARGET, TOO_HARD, bestLevel, chance } from './skill'

export const REVIEW = 'powtorka'
const LENGTH = 10
const MIXED = 3

type Cards = Record<string, Card>
type Item = { source: Task | Generator | Drill | Puzzle | Phrase; topic: Topic }

const allOf = (topic: Topic): Item[] => [...(topic.tasks ?? []), ...(topic.generators ?? []), ...(topic.drills ?? []), ...(topic.puzzles ?? []), ...(topic.phrases ?? [])].map(source => ({ source, topic }))
/** Poziom podstawowy pomija najtrudniejsze zadania. Arkusz egzaminu jest zawsze cały. */
const isAdvanced = (topic: Topic) => progress.advanced.includes(topic.route.split('/')[0])
const inScope = ({ source, topic }: Item) => topic.exam || !('level' in source) || source.level < 3 || isAdvanced(topic)
/** Bez najtrudniejszych zadań nie ma czego przełączać. Arkusz jest zawsze cały, więc się nie liczy. */
export const hasAdvanced = (subject: Subject) =>
  subject.stages.some(s => s.advanced) || subject.topics.some(t => !t.exam && allOf(t).some(({ source }) => 'level' in source && source.level === 3))
const itemsOf = (topic: Topic) => allOf(topic).filter(inScope)
const items = subjects.flatMap(s => s.topics.flatMap(allOf))

type State = Pick<Progress, 'cards' | 'skill'>
type Known = Pick<Progress, 'cards' | 'unlocked' | 'intros' | 'sessions'>

/** Poziom ucznia w dziale. Nowy dział startuje w połowie drogi do średniej z przedmiotu. */
export function skillIn(route: string, skill: State['skill']): number {
  if (route in skill) return skill[route]
  const subject = route.slice(0, route.indexOf('/') + 1)
  const known = Object.entries(skill).filter(([r]) => r.startsWith(subject)).map(([, n]) => n)
  return known.length ? known.reduce((a, b) => a + b) / known.length / 2 : 0
}

const levelFor = ({ topic }: Item, skill: State['skill']) => {
  const best = bestLevel(skillIn(topic.route, skill))
  return best === 3 && !isAdvanced(topic) ? 2 : best
}

/** Losuje zadanie, którego treści nie było jeszcze w tej lekcji. Gdy łatwe liczby się skończą, sięga po dalsze. */
function fresh(item: Item, skill: State['skill'], used: Question[]): Question | undefined {
  const best = levelFor(item, skill)
  for (let i = 0; i < 60; i++) {
    const q = make(item, i < 30 ? best : 3)
    if (!used.some(u => same(u, q))) return q
  }
}

const make = ({ source, topic }: Item, level: Question['level']): Question =>
  'params' in source ? generate(narrow(source, level), undefined, level) : 'card' in source ? drill(source, level) : 'moves' in source ? puzzle(source) : 'notes' in source ? phrase(source, topic) : toQuestion(source)
const ask = (item: Item, skill: State['skill']) => make(item, levelFor(item, skill))
/** Zadanie jest powtórką spoza bieżącego działu, więc można je pominąć. */
export const isReview = (q: Question) => !!q.label?.startsWith('Powtórka: ')
const askReview = (item: Item, skill: State['skill']): Question => ({ ...ask(item, skill), label: `Powtórka: ${item.topic.title}` })

/** Przedmiot z adresu działu albo jego powtórek (`powtorka/math`). Sama `powtorka` to wszystkie przedmioty. */
export const subjectOf = (route: string) => {
  const [first, second] = route.split('/')
  return subjects.find(s => s.id === (first === REVIEW ? second : first))
}

/** Zadania, których termin powtórki minął, od najstarszych. Z podanym przedmiotem tylko jego. */
export const due = (cards: Cards, day: number, subject?: Subject) =>
  items.filter(i => cards[i.source.id]?.due <= day && inScope(i) && (!subject || subject.topics.includes(i.topic))).sort((a, b) => cards[a.source.id].due - cards[b.source.id].due)

export const required = (topic: Topic) => {
  const [subject] = topic.route.split('/')
  return (topic.requires ?? []).map(id => subjects.find(s => s.id === subject)!.topics.find(t => t.route === `${subject}/${id}`)!)
}

export const MEDALS = ['', '🥉', '🥈', '🥇']
const MASTERED = 0.8

/** Medal za utrwalenie 80% działu: brąz po poznaniu, srebro i złoto po kolejnych powtórkach w terminie. */
export function mastery(topic: Topic, cards: Cards) {
  const own = itemsOf(topic)
  const need = Math.ceil(own.length * MASTERED)
  const have = (level: number) => own.filter(i => (cards[i.source.id]?.box ?? 0) >= level).length
  let level = 0
  while (level < 3 && have(level + 1) >= need) level++
  return level === 3 ? { level, missing: 0, share: 1 } : { level, missing: need - have(level + 1), share: have(level + 1) / need }
}

/** Ile zadań działu uczeń już umie i ile ich jest razem. */
export function solved(topic: Topic, cards: Cards) {
  const own = itemsOf(topic)
  return { have: own.filter(i => cards[i.source.id]?.box > 0).length, all: own.length }
}

/** Uczeń już tu był. Tylko takie działy są odkryte na mapie, ale wejść można do każdego. */
export const visited = (topic: Topic, p: Known) =>
  p.intros.includes(topic.route) ||
  p.unlocked.includes(topic.route) ||
  topic.route in p.sessions ||
  allOf(topic).some(i => i.source.id in p.cards)

/** Dział w sam raz na teraz: uczeń już tu był albo ma brąz w wymaganych. */
export const isOpen = (topic: Topic, p: Known) =>
  visited(topic, p) ||
  required(topic).every(t => mastery(t, p.cards).level > 0)

/** Rzędy drzewka: dział leży rząd pod najniższym z wymaganych. */
export function tree(topics: Topic[]): Topic[][] {
  const depth = (t: Topic): number => Math.max(0, ...required(t).map(r => depth(r) + 1))
  const rows: Topic[][] = []
  for (const t of topics) (rows[depth(t)] ??= []).push(t)
  // Etap może zaczynać się od działu, który wymaga czegoś z wcześniejszego etapu.
  return rows.filter(Boolean)
}

/**
 * Wybiera kolejne zadanie działu: najpierw zaległe, potem nowe, a na końcu już umiane.
 * Wśród nowych bierze to, które uczeń rozwiąże z szansą najbliższą TARGET. Za trudne czekają,
 * aż uczeń poćwiczy na generatorach.
 */
export function choose(topic: Topic, { cards, skill }: State, day: number, used: Question[]): Question {
  const usedIds = used.map(q => q.id)
  const level = skillIn(topic.route, skill)
  const isGenerator = (i: Item) => 'params' in i.source
  // Generator może wrócić w tej samej lekcji, bo daje nowe liczby, ale nie dwa razy pod rząd.
  const all = itemsOf(topic)
  // Raz przeczytany materiał wykorzystujemy do końca. Powtórka z innego działu może wejść w środek.
  const material = used.findLast(q => !q.label)?.material?.text
  const sibling = material && all.find(({ source }) =>
    'material' in source && source.material?.text === material && !usedIds.includes(source.id) && !(cards[source.id]?.due > day))
  if (sibling) return ask(sibling, skill)
  const free = all.filter(i => (isGenerator(i) ? usedIds.at(-1) !== i.source.id : !usedIds.includes(i.source.id)))
  const pool = free.length ? free : all.filter(isGenerator)
  const distance = (i: Item) => ('level' in i.source ? Math.abs(chance(level, i.source.level) - TARGET) : 0)
  const tooHard = (i: Item) => 'level' in i.source && chance(level, i.source.level) < TOO_HARD
  const waiting = all.some(i => !cards[i.source.id] && !usedIds.includes(i.source.id) && tooHard(i))
  const rank = (i: Item) => {
    const card = cards[i.source.id]
    // Trzeci raz ten sam rachunek dopiero po umianych zadaniach, chyba że uczeń ćwiczy przed trudniejszymi.
    if (!waiting && usedIds.filter(id => id === i.source.id).length > 1) return 5
    if (usedIds.includes(i.source.id)) return 2
    if (!card) return (tooHard(i) ? 3 : 1) + distance(i)
    if (card.due <= day) return 0
    return isGenerator(i) ? 2 : 4 + card.due / 1e6
  }
  const sorted = shuffled(pool).sort((a, b) => rank(a) - rank(b))
  for (const item of sorted) {
    const q = fresh(item, skill, used)
    if (q) return q
  }
  return ask(sorted[0], skill)
}

/** Czy kolejne zadania lekcji wolno wymieniać na lepiej dobrane. */
export const isAdaptive = (topic: Topic | undefined) => !!topic && !topic.exam && !topic.phrases

/** Co robić po lekcji: ten sam dział, dopóki ma nowe lub zaległe zadania, potem powtórki z tego przedmiotu, potem następny dział. */
export function nextRoute(route: string, p: Known, day: number, reviews = true): string | null {
  const subject = subjectOf(route)
  const hasWork = (t: Topic) => !t.exam && itemsOf(t).some(i => (p.cards[i.source.id]?.due ?? day) <= day)
  const current = subject?.topics.find(t => t.route === route)
  if (current && hasWork(current)) return route
  if (reviews && due(p.cards, day, subject).length) return subject ? `${REVIEW}/${subject.id}` : REVIEW
  return subject?.topics.find(t => hasWork(t) && isOpen(t, p))?.route ?? null
}

/** Układa lekcję z zadań działu i zaległych powtórek z reszty przedmiotu. */
export function plan(route: string, state: State, day: number): Question[] {
  const { cards, skill } = state
  const review = (i: Item) => askReview(i, skill)
  if (route.split('/')[0] === REVIEW) return shuffled(due(cards, day, subjectOf(route)).slice(0, LENGTH)).map(review)

  const subject = subjectOf(route)!
  const topic = subject.topics.find(t => t.route === route)!
  if (topic.exam || topic.phrases) return itemsOf(topic).map(i => ask(i, skill))

  const mixed = due(cards, day, subject)
    .filter(i => i.topic !== topic)
    .slice(0, MIXED)
    .map(review)
  const n = LENGTH - mixed.length

  const questions: Question[] = []
  while (questions.length < n) questions.push(choose(topic, state, day, questions))
  // Powtórki rozrzucone po lekcji, ale nie na samym początku.
  for (const q of mixed) questions.splice(1 + Math.floor(Math.random() * questions.length), 0, q)
  return questions
}

export const topicOf = (q: Question) => items.find(i => i.source.id === q.id)?.topic

/** To samo zadanie jeszcze raz: generator daje nowe liczby, zwykłe zadanie inną kolejność odpowiedzi. */
export function again(q: Question): Question {
  const item = items.find(i => i.source.id === q.id)
  let next = q
  for (let i = 0; item && i < 30 && (i === 0 || same(next, q)); i++) next = make(item, q.level ?? 2)
  return { ...next, label: 'Jeszcze raz' }
}
