import { extendStreak, progress, save, today, type Card } from './progress'

export const CHEST_MIN = 50

/** Nowe zadanie albo powtórka w terminie. Bez takich nie ma skrzynki. */
export const isUseful = (card: Card | undefined) => !card || card.due <= today()

/** Koniec lekcji: przedłuża serię dni i daje skrzynkę, jeśli się należy. */
export function finishLesson(percent: number, useful: number) {
  const { loot, streak, calm } = progress
  const chest = !calm && percent >= CHEST_MIN && useful > 0
  save({
    streak: extendStreak(streak, today()),
    loot: chest ? { ...loot, chests: loot.chests + 1 } : loot,
  })
  return chest
}
