import { petName, progress, review, save, streakAlive, today } from './progress'
import { finishLesson, isUseful } from './rewards'
import { earn, levelOf, xpFor } from './shop'
import { multiplier, points, train } from './skill'

/** Karty i poziomy z Azure leżą w tym samym zapisie co reszta, z takim początkiem w nazwie. */
export const AZURE = 'azure/'
const ID = /^azure\/[\w.-]{1,80}$/
const natural = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < 10_000

const own = <T>(all: Record<string, T>) => Object.fromEntries(Object.entries(all).filter(([id]) => id.startsWith(AZURE)))
const others = <T>(all: Record<string, T>) => Object.fromEntries(Object.entries(all).filter(([id]) => !id.startsWith(AZURE)))

function state() {
  const { profile, streak, calm, loot } = progress
  const level = levelOf(profile.xp)
  const paper = profile.wear.paper
  return {
    name: petName(), level, xp: profile.xp, from: xpFor(level), to: xpFor(level + 1), points: profile.points,
    streak: calm || !streakAlive(streak, today()) ? 0 : streak.count,
    chests: calm ? 0 : loot.chests,
    // Tablica i kosmos są zawsze ciemne.
    theme: paper === 'board' || paper === 'space' ? 'dark' : progress.theme,
    today: today(),
    cards: own(progress.cards),
  }
}

/** Obsługuje jedną wiadomość z Azure. Dane są z innej strony, więc nieznane i błędne pomija. */
export function handle(m: any) {
  if (m.type === 'state') return { state: state() }
  if (m.type === 'answer') {
    const { question, topic, level, hit, combo } = m
    if (!ID.test(question) || !ID.test(topic) || ![1, 2, 3].includes(level) || typeof hit !== 'boolean' || !natural(combo)) return null
    const card = progress.cards[question]
    const skill = progress.skill[topic] ?? 0
    const reward = hit ? points(skill, level, combo) : 0
    save({
      cards: { ...progress.cards, [question]: review(card, hit, today()) },
      skill: { ...progress.skill, [topic]: train(skill, level, hit) },
      profile: earn(progress.profile, reward),
    })
    return { reward, times: hit ? multiplier(combo) : 1, useful: isUseful(card), state: state() }
  }
  if (m.type === 'finish') {
    const { correct, total, useful } = m
    if (!natural(correct) || !natural(total) || !natural(useful) || total < 1 || correct > total) return null
    return { chest: finishLesson(Math.round((correct / total) * 100), useful), state: state() }
  }
  // Punkty i seria są wspólne z resztą Koko, więc zostają.
  if (m.type === 'reset') {
    save({ cards: others(progress.cards), skill: others(progress.skill) })
    return { state: state() }
  }
  return null
}

/** Ile pytań z Azure uczeń już umie, na kartę ekranu startowego. */
export const azureKnown = () => Object.values(own(progress.cards)).filter(c => c.box > 0).length
