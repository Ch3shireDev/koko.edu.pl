import type { Topic } from './content'
import { Koko } from './Koko'
import { MEDALS, isOpen, mastery, required } from './plan'
import { progress } from './progress'
import { INTRO_POINTS } from './shop'

/** Wejście do działu z wprowadzeniem. Uczeń sam wybiera, czy najpierw patrzy na przykłady, czy od razu rozwiązuje. */
export function TopicPage({ topic }: { topic: Topic }) {
  const { level, missing, share } = mastery(topic, progress.cards)
  const session = progress.sessions[topic.route]
  const done = progress.intros.includes(topic.route)
  // Samo wejście na ten ekran nie znaczy, że uczeń coś tu już zrobił.
  const helpful = isOpen(topic, { ...progress, unlocked: [] }) ? [] : required(topic).filter(t => mastery(t, progress.cards).level === 0)
  return (
    <main>
      <header>
        <a className="icon" href={`#/${topic.route.split('/')[0]}`} aria-label="Wróć na mapę">←</a>
        <h1 className="grow">{topic.icon} {topic.title}</h1>
      </header>
      <div className="hello">
        <Koko mood={helpful.length ? 'think' : 'happy'} />
        <div className="bubble">
          <p>{helpful.length ? 'Nieznany teren! Wejdź śmiało, choć może być trudno.' : topic.description}</p>
        </div>
      </div>
      {helpful.length > 0 && (
        <p className="helpful">Pomoże: {helpful.map((t, i) => <span key={t.route}>{i > 0 && ', '}<a href={`#/${t.route}`}>{t.title}</a></span>)}</p>
      )}
      <nav className="cards">
        {topic.elements ? (
          <a className="card wide" href={`#/${topic.route}/uklad`}>
            <span className="card-icon">🗺️</span>
            <div>
              <h2>Układ okresowy</h2>
              <p>Dotknij pierwiastka i poznaj jego właściwości.</p>
            </div>
          </a>
        ) : <a className="card wide" href={`#/${topic.route}/wprowadzenie`}>
          <span className="card-icon">📖</span>
          <div>
            <h2>Wprowadzenie</h2>
            <p>Przykłady krok po kroku. Nieobowiązkowe.</p>
            <small>{done ? '✅ Zaliczone' : `⭐ +${topic.intro! * INTRO_POINTS} za uzupełnienie luk`}</small>
          </div>
        </a>}
        <a className="card wide" href={`#/${topic.route}/quiz`}>
          <span className="card-icon">⚡</span>
          <div>
            <h2>Quiz</h2>
            <p>{session ? `Lekcja w toku: zadanie ${session.index + 1} z ${session.questions.length}` : 'Zadania dobrane do ciebie.'}</p>
            <progress value={level === 3 ? 1 : share} max={1} aria-label="Postęp do medalu" />
            <small>{level === 3 ? '🥇 Opanowane!' : `Do ${MEDALS[level + 1]} brakuje: ${missing}`}</small>
          </div>
        </a>
      </nav>
    </main>
  )
}
