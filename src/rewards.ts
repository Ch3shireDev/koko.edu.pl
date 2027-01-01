import type { Level } from './content'
import { extendStreak, progress, review, save, today, type Card } from './progress'
import { earn } from './shop'
import { points, train } from './skill'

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

/** Odpowiedź z modułu spoza przedmiotów (Azure, Pułapki myślenia): karta powtórki, poziom działu i punkty jak w lekcji. */
export function answerModule(question: string, topic: string, level: Level, hit: boolean, combo: number) {
  const card = progress.cards[question]
  const skill = progress.skill[topic] ?? 0
  const reward = hit ? points(skill, level, combo) : 0
  save({
    cards: { ...progress.cards, [question]: review(card, hit, today()) },
    skill: { ...progress.skill, [topic]: train(skill, level, hit) },
    profile: earn(progress.profile, reward),
  })
  return { reward, useful: isUseful(card) }
}

/** Ile pytań modułu uczeń już umie, na kartę ekranu startowego. */
export const moduleKnown = (module: string) => Object.entries(progress.cards).filter(([id, c]) => id.startsWith(`${module}/`) && c.box > 0).length
