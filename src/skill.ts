import type { Level } from './content'

/** Tyle zadań uczeń ma trafiać: dość trudno, by się uczył, i dość łatwo, by nie rezygnował. */
export const TARGET = 0.8
/** Nowe zadanie z mniejszą szansą czeka, jeśli jest co ćwiczyć. */
export const TOO_HARD = 0.6
export const MAX_SKILL = 4
const SPEED = 0.8
const GUESS = 0.25

/** Szansa na dobrą odpowiedź (model Rascha z poprawką na zgadywanie). Poziom 0 to 80% w łatwych zadaniach. */
export const chance = (skill: number, level: Level) => GUESS + (1 - GUESS) / (1 + Math.exp(level - 2 - skill))

/** Poziom po odpowiedzi, jak w rankingu Elo: niespodzianka zmienia go mocniej niż wynik oczekiwany. */
export const train = (skill: number, level: Level, hit: boolean) =>
  Math.max(-MAX_SKILL, Math.min(MAX_SKILL, skill + SPEED * ((hit ? 1 : 0) - chance(skill, level))))

export const bestLevel = (skill: number) =>
  ([1, 2, 3] as const).reduce((a, b) => (Math.abs(chance(skill, b) - TARGET) < Math.abs(chance(skill, a) - TARGET) ? b : a))

/** Co tyle dobrych odpowiedzi z rzędu rośnie mnożnik punktów. */
export const COMBO_STEP = 3
export const MAX_MULTIPLIER = 3
export const multiplier = (combo: number) => Math.min(MAX_MULTIPLIER, 1 + Math.floor(combo / COMBO_STEP))

/** Zadanie w sam raz daje 100 punktów, banalne kilkanaście, a trudne więcej. Seria mnoży wynik x2 lub x3. */
export const points = (skill: number, level: Level, combo: number) =>
  Math.round(Math.max(10, (1 - chance(skill, level)) * 500)) * multiplier(combo)
