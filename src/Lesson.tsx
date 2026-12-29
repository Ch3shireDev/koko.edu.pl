import { Suspense, lazy, useEffect, useState, type MouseEvent } from 'react'
import { Chest } from './Album'
import { subjects, type Results, type Topic } from './content'
import { Confetti } from './Confetti'
import { Because, BusyKoko, Choices, Keypad, NextButton, Order, Steps, readingTime } from './Examples'
import { log } from './debug'
import { FigureView } from './FigureView'
import { Koko } from './Koko'
import { leaveTo } from './nav'
import { ElementCard, PeriodicTable } from './PeriodicTable'
import { MEDALS, REVIEW, again, choose, hasAdvanced, isAdaptive, isOpen, isReview, mastery, nextRoute, plan, skillIn, topicOf } from './plan'
import { extendStreak, progress, review, save, today, type Session } from './progress'
import { ABILITIES, earn, levelOf } from './shop'
import { Burst, ComboChip, LessonBar } from './LessonBar'
import { bestLevel, multiplier, points, train } from './skill'
import { RichText } from './RichText'

const Board = lazy(() => import('./Board'))
const Notes = lazy(() => import('./Staff'))

const defaultResults: Results = {
  perfect: { emoji: '💎', title: 'Mistrzostwo!', text: 'Perfekcyjny wynik!' },
  great: { emoji: '🏆', title: 'Świetny wynik!', text: 'Brakuje bardzo niewiele do 100%. Spróbuj jeszcze raz!' },
  good: { emoji: '🥈', title: 'Dobry początek!', text: 'Podstawy już są. Kolejne podejście utrwali wiedzę.' },
  poor: { emoji: '📖', title: 'Czas na powtórkę', text: 'Przeczytaj wyjaśnienia i spróbuj jeszcze raz.' },
}

const days = (n: number) => `${n} ${n === 1 ? 'dzień' : 'dni'}`
const CHEST_MIN = 50
const MILESTONES = [3, 7, 14, 30, 50, 100]

const start = (route: string, topic?: Topic): Session => {
  const questions = plan(route, progress, today())
  return {
    questions, first: questions.length, index: 0, picked: null, correct: 0, points: 0, combo: 0, maxCombo: 0,
    xp: progress.profile.xp,
    useful: 0, level: topic && mastery(topic, progress.cards).level,
  }
}

export function Lesson({ route, topic, back }: { route: string; topic?: Topic; back: string }) {
  const [s, setS] = useState<Session>(() => progress.sessions[route] ?? start(route, topic))
  const [done, setDone] = useState(false)

  useEffect(() => {
    const { [route]: _, ...others } = progress.sessions
    save({ sessions: done ? others : { ...others, [route]: s } })
  }, [s, done])
  useEffect(() => { scrollTo(0, 0) }, [s.index, done]) // klamry: scrollTo zwraca Promise, a React wziąłby go za cleanup

  const [round, setRound] = useState(0)
  const restart = () => {
    log('nowa lekcja', route)
    // Przerwana lekcja pamięta poziom i medal sprzed jej początku, żeby na końcu pokazać awans.
    setS({ ...start(route, topic), ...(!done && { xp: s.xp, level: s.level }) })
    setDone(false)
    setRound(round + 1)
  }

  const percent = Math.round((s.correct / s.first) * 100)
  if (done) {
    const r = (topic?.results ?? defaultResults)[percent === 100 ? 'perfect' : percent >= 80 ? 'great' : percent >= 50 ? 'good' : 'poor']
    const { count } = progress.streak
    const medal = topic ? mastery(topic, progress.cards) : null
    const won = medal && medal.level > (s.level ?? medal.level)
    const opened = won && s.level === 0
      ? subjects.flatMap(x => x.topics).filter(t => t.requires?.some(id => topic!.route.endsWith(`/${id}`)) && t.route.split('/')[0] === topic!.route.split('/')[0] && isOpen(t, progress))
      : []
    // Po egzaminie i skończonym dziale prowadzimy dalej, a nie z powrotem do tego samego.
    const following = nextRoute(route, progress, today())
    const instead = following?.startsWith(REVIEW) && nextRoute(route, progress, today(), false)
    const nextTopic = subjects.flatMap(x => x.topics).find(t => t.route === (instead || following))
    const subject = route.split('/')[0]
    const ready = topic && hasAdvanced(subjects.find(x => x.id === subject)!) && !progress.advanced.includes(subject) && bestLevel(skillIn(route, progress.skill)) === 3
    const { xp, points: saldo } = progress.profile
    const level = levelOf(xp)
    const grown = level > levelOf(s.xp ?? xp)
    const ability = ABILITIES.find(([l]) => l === level)?.[1]
    return (
      <main className="results">
        {percent === 100 && <Confetti />}
        <Koko mood={percent === 100 || won ? 'cool' : percent >= 50 ? 'cheer' : 'happy'} dance={s.correct} />
        <h1>{r.emoji} {r.title}</h1>
        <p className="score">{percent}%</p>
        <p>{s.correct} z {s.first} za pierwszym razem · ⭐ {s.points} pkt · najdłuższe combo ⚡ {s.maxCombo}</p>
        <p>{r.text}</p>
        {medal && (won ? (
          <p className="streak pop">{MEDALS[medal.level]} Nowy medal!{opened.length > 0 && ` Dasz teraz radę też tu: ${opened.map(t => t.title).join(', ')}`}</p>
        ) : medal.level < 3 && (
          <p>Do medalu {MEDALS[medal.level + 1]} brakuje: {medal.missing}{medal.level > 0 && ' (w powtórkach)'}</p>
        ))}
        {grown && <p className="streak pop">🎉 Poziom profilu {level}!{ability && ` Odblokowane: ${ability}`}</p>}
        {!progress.calm && <p className="streak">🔥 Seria: {days(count)}{MILESTONES.includes(count) && '. Brawo, kamień milowy!'}</p>}
        {!progress.calm && (progress.loot.chests > 0 ? <Chest /> : <p>{percent < CHEST_MIN ? `Skrzynka czeka od ${CHEST_MIN}% za pierwszym razem.` : 'Skrzynki są za nowe zadania i powtórki w terminie.'}</p>)}
        {following === route ? (
          <button className="primary" onClick={restart}>Następna lekcja</button>
        ) : following && (
          <a className="primary" href={`#/${following}`} onClick={leaveTo(`#/${following}`)}>{following.startsWith(REVIEW) ? 'Czas na powtórki' : `Dalej: ${nextTopic?.title}`}</a>
        )}
        {instead && <a className="secondary" href={`#/${instead}`} onClick={leaveTo(`#/${instead}`)}>Bez powtórek, dalej: {nextTopic?.title}</a>}
        {topic?.phrases && <button className="secondary" onClick={restart}>⟲ Zagraj jeszcze raz</button>}
        {ready && (
          <button className="secondary" onClick={() => { save({ advanced: [...progress.advanced, subject] }); restart() }}>🌶️ Spróbuj poziomu zaawansowanego</button>
        )}
        <a className="secondary" href="#/ustawienia/maskotka" onClick={leaveTo('#/ustawienia/maskotka')}>Wydaj punkty: ⭐ {saldo}</a>
        <a className="secondary" href={back} onClick={leaveTo(back)}>Na dziś wystarczy</a>
      </main>
    )
  }

  const q = s.questions[s.index]
  const answered = s.picked !== null
  const ok = s.picked === q.correct
  const retry = s.index >= s.first
  const last = s.index === s.questions.length - 1
  const times = multiplier(s.combo)
  /** Mnożnik dotyczy tylko zadań za pierwszym razem, zob. `answer`. */
  const boosted = answered && ok && !retry && !s.slipped && times > 1
  const examples = topicOf(q)?.examples?.filter(e => e.for?.includes(q.id))

  const answer = (picked: number) => {
    const solved = picked === q.correct
    const hit = solved && !s.slipped
    log('odpowiedź', { id: q.id, wybrana: q.options[picked], poprawna: q.options[q.correct], dogrywka: retry, poprawka: s.slipped })
    // Dogrywka daje stałe punkty, nie liczy się do combo i nie zmienia poziomu.
    if (retry) {
      if (solved) save({ profile: earn(progress.profile, 50) })
      return setS({ ...s, picked, reward: 50, points: s.points + (solved ? 50 : 0) })
    }
    const card = progress.cards[q.id]
    const home = topicOf(q)?.route
    const skill = home ? skillIn(home, progress.skill) : 0
    save({
      cards: { ...progress.cards, [q.id]: review(card, hit, today()) },
      skill: home ? { ...progress.skill, [home]: train(skill, q.level ?? 2, hit) } : progress.skill,
    })
    const combo = hit ? s.combo + 1 : 0
    const reward = hit ? points(skill, q.level ?? 2, combo) : solved ? 50 : 0
    save({ profile: earn(progress.profile, reward) })
    setS({
      ...s, picked, combo, reward,
      // Poprawione od razu nie wraca pod koniec lekcji. W arkuszu nie ma dogrywki. Błędne zadanie wróci jutro w powtórkach.
      questions: solved || topic?.exam ? s.questions : [...s.questions, again(q)],
      useful: (s.useful ?? 0) + (!card || card.due <= today() ? 1 : 0),
      correct: s.correct + (hit ? 1 : 0),
      points: s.points + reward,
      maxCombo: Math.max(s.maxCombo, combo),
    })
  }
  /** Wpisana odpowiedź. Błędną zapamiętujemy obok poprawnej, żeby było widać obie. */
  const submit = (text: string) => {
    const hit = text === q.options[0] || !!q.accept?.includes(text)
    if (!hit) q.options[1] = text
    answer(hit ? 0 : 1)
  }
  const next = () => {
    if (!last) {
      const index = s.index + 1
      const questions = [...s.questions]
      // Następne zadanie wybieramy dopiero teraz, gdy znamy ostatnią odpowiedź. Powtórki zostają.
      if (index < s.first && !questions[index].label && isAdaptive(topic))
        questions[index] = choose(topic!, progress, today(), questions.slice(0, index))
      return setS({ ...s, questions, picked: null, slipped: false, index })
    }
    finish(s)
  }
  const finish = (end: Session) => {
    const { loot, streak, calm } = progress
    const percent = Math.round((end.correct / end.first) * 100)
    log('koniec lekcji', { route, procent: percent, zadania: end.questions.map(x => x.id) })
    const chest = !calm && percent >= CHEST_MIN && (end.useful ?? 0) > 0
    save({
      streak: extendStreak(streak, today()),
      loot: chest ? { ...loot, chests: loot.chests + 1 } : loot,
    })
    setS(end)
    setDone(true)
  }
  /** Pominięta powtórka wraca jutro, bez zmiany stopnia utrwalenia. W dziale zastępuje ją zadanie z tego działu. */
  const skip = (e: MouseEvent) => {
    log('pominięta powtórka', q.id)
    const card = progress.cards[q.id]
    if (card) save({ cards: { ...progress.cards, [q.id]: { ...card, due: Math.max(card.due, today() + 1) } } })
    setRound(round + 1)
    if (topic) return setS({ ...s, questions: s.questions.with(s.index, choose(topic, progress, today(), s.questions.slice(0, s.index))) })
    const rest = { ...s, questions: s.questions.toSpliced(s.index, 1), first: s.first - 1 }
    if (s.index < rest.questions.length) return setS(rest)
    if (rest.first) return finish(rest)
    // Pominięte wszystko: nie ma wyniku ani nagrody.
    const { [route]: _, ...others } = progress.sessions
    save({ sessions: others })
    leaveTo(back)(e)
  }
  const turn = `${round}-${s.index}`

  return (
    <main className="lesson">
      <header>
        <a className="icon" href={back} onClick={leaveTo(back)} aria-label="Wyjdź z lekcji">✕</a>
        <LessonBar value={s.index + (answered ? 1 : 0)} max={s.questions.length} combo={s.combo} spark={answered && ok} />
        <span>⭐ {s.points}</span>
        <ComboChip key={s.combo} combo={s.combo} />
      </header>
      {boosted && times > multiplier(s.combo - 1) && <Burst times={times} />}
      <div className="about">
        <small className="label">
          <span role="img" aria-label={`Trudność: ${q.level ?? 2} z 3`}>{'🌶️'.repeat(q.level ?? 2)}</span> {q.label}
        </small>
        {isReview(q) && !answered && !s.slipped && <button className="skip" onClick={skip}>Pomiń powtórkę</button>}
      </div>
      {q.material && (
        <section className="material" aria-label="Materiał do zadania">
          <p><RichText text={q.material.text} /></p>
          {q.material.figure && <FigureView figure={q.material.figure} />}
        </section>
      )}
      <h1 key={turn} className="question"><RichText text={q.question} /></h1>
      {q.figure && <FigureView figure={q.figure} />}
      {q.board && (
        <Suspense fallback={<div className={q.moves ? 'board' : 'board small'} />}>
          <Board key={turn} fen={q.board} moves={q.moves} replies={q.replies} answered={answered} onSlip={() => setS({ ...s, slipped: true })} onDone={hit => answer(hit ? 0 : 1)} />
        </Suspense>
      )}
      {q.notes && (
        <Suspense fallback={<div className="staff" />}>
          <Notes key={turn} notes={q.notes} tempo={q.tempo} answered={answered} onReset={topic && restart} onSlip={() => setS({ ...s, slipped: true })} onDone={() => answer(0)} />
        </Suspense>
      )}
      {q.place && <PeriodicTable mark={q.element} />}
      {/* Koko zajmuje się przedmiotem, jeśli zostało na nią miejsce, zob. Scene.tsx. */}
      <div className="perch" aria-hidden="true">
        <div>
          {topic && <span className="watermark">{topic.icon}</span>}
          {!answered && <BusyKoko route={topicOf(q)?.route ?? route} />}
        </div>
      </div>
      {q.moves || q.notes ? null : q.order ? <Order key={`order${turn}`} question={q} answered={answered} onSubmit={submit} /> : q.parts ? <Because key={`parts${turn}`} question={q} answered={answered} onSubmit={submit} /> : q.keys && !answered ? <Keypad key={turn} question={q} onSubmit={submit} /> : <Choices question={q} picked={s.picked} onPick={answer} />}
      <footer className={answered ? (ok ? 'ok' : 'no') : ''} aria-live="polite">
        {answered && (
          <>
            <Koko mood={!ok ? 'oops' : s.combo >= 5 ? 'cool' : 'cheer'} dance={s.index} />
            <h2>{ok ? `${s.slipped ? 'Poprawione!' : 'Dobrze!'} +${s.reward} pkt${boosted ? ` (x${times})` : ''}` : retry ? 'Jeszcze nie. Wróci w powtórkach:' : 'Jeszcze nie. Zobacz dlaczego:'}</h2>
            <p><RichText text={q.explanation} /></p>
            {q.element && <ElementCard symbol={q.element} map={!q.place} />}
            {!ok && !!examples?.length && (
              <details className="hint">
                <summary>📖 Przypomnij przykład</summary>
                {examples.map(e => (
                  <div key={e.title}><h3>{e.title}</h3><p><RichText text={e.problem} /></p>{e.figure && <FigureView figure={e.figure} />}<Steps steps={e.steps} /></div>
                ))}
              </details>
            )}
            <NextButton key={s.index} wait={readingTime(q.explanation, ok)} onClick={next}>{last ? 'Pokaż wynik' : 'Dalej'}</NextButton>
          </>
        )}
      </footer>
    </main>
  )
}
