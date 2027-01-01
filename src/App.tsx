import { Suspense, lazy, useEffect, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { COLORS, onFinish, useTimer } from 'pomodoro'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Album } from './Album'
import { AzureScreen } from './AzureScreen'
import { collectibles, isLoaded, load, subjects, type Subject, type Topic } from './content'
import { DebugPanel, startDebug } from './DebugPanel'
import { Intro } from './Examples'
import { Koko } from './Koko'
import { TableScreen } from './PeriodicTable'
import { Lesson } from './Lesson'
import { TopBar, applyLook } from './Profile'
import { finishPhase } from './pomodoro'
import { PomodoroScreen } from './PomodoroScreen'
import { REVIEW, due, mastery, subjectOf } from './plan'
import { petName, progress, refresh, save, streakAlive, today, useProfile } from './progress'
import { moduleKnown } from './rewards'
import { Settings } from './Settings'
import { TopicPage } from './TopicPage'
import { WorldMap } from './WorldMap'

// Cały kurs jest w osobnym pliku, wczytywanym dopiero po otwarciu.
const BiasesScreen = lazy(() => import('./BiasesScreen'))

// Druga karta zapisuje w tej samej pamięci. Powrót przyciskiem „wstecz” może pominąć zdarzenie `storage`.
addEventListener('storage', refresh)
addEventListener('pageshow', refresh)
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh() })

// Minutnik działa w całej aplikacji, więc punkty przychodzą też w trakcie lekcji.
onFinish(finishPhase)

// Pełny tytuł z index.html, bo Google czyta stronę po uruchomieniu skryptu.
const homeTitle = document.title

// Przyjmuje też adresy starej wersji: #!/math/linear-equations
const route = () => location.hash.replace(/^#!?\/?/, '').replace(/\/$/, '')
const subscribe = (cb: () => void) => {
  addEventListener('hashchange', cb)
  return () => removeEventListener('hashchange', cb)
}

type InstallEvent = Event & { prompt(): Promise<void> }
let installEvent: InstallEvent | null = null
addEventListener('beforeinstallprompt', e => {
  e.preventDefault()
  installEvent = e as InstallEvent
  dispatchEvent(new Event('installable'))
})

function Install() {
  const [event, setEvent] = useState(installEvent)
  useEffect(() => {
    const update = () => setEvent(installEvent)
    addEventListener('installable', update)
    return () => removeEventListener('installable', update)
  }, [])
  if (matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) return null
  if (event)
    return (
      <button className="notice" onClick={() => { event.prompt(); installEvent = null; setEvent(null) }}>
        📲 Zainstaluj Koko i ucz się bez internetu
      </button>
    )
  if (/iPhone|iPad/.test(navigator.userAgent))
    return <p className="notice">📲 Aby zainstalować: Udostępnij → „Do ekranu początkowego”</p>
  return null
}

function StreakStatus() {
  const { streak } = progress
  const day = today()
  if (!streakAlive(streak, day))
    return <p>{streak.record > 0 ? `Zacznij nową serię. Twój rekord: ${streak.record}.` : 'Zrób pierwszą lekcję i zacznij serię dni.'}</p>
  return (
    <p>
      <strong className="streak">🔥 {streak.count} {streak.freezes > 0 && `· ❄️ ${streak.freezes}`}</strong><br />
      {streak.last >= day ? 'Dzisiaj zaliczone!' : 'Jedna lekcja dziś podtrzyma serię.'}
    </p>
  )
}

/** Wspólny motyw: przedmiot zmienia kolor i wzór tła, a dział lekko przesuwa odcień. */
const TINTS = ['#5b4bc4', '#a3420b', '#0a7490', '#8a1f6a', '#0b7a5e']
const theme = (subject?: Subject, topic?: Topic) => {
  const tint = topic && TINTS[subject!.topics.indexOf(topic) % TINTS.length]
  return { '--color': !subject ? '#5b4bc4' : tint ? `color-mix(in srgb, ${subject.color} 72%, ${tint})` : subject.color } as CSSProperties
}

const AZURE_THEME = { '--color': '#0067b8' } as CSSProperties
const BIASES_THEME = { '--color': '#b4325a' } as CSSProperties

/** Koko na starcie: śpi w nocy, a dotknięta podskakuje. */
function Greeting() {
  const [jump, setJump] = useState(0)
  const hour = new Date().getHours()
  return (
    <div className="hello">
      <div onClick={() => setJump(n => n + 1)}>
        <Koko key={jump} mood={jump ? 'cheer' : hour >= 22 || hour < 6 ? 'sleep' : 'happy'} dance={jump} />
      </div>
      <div>
        <h1 className="logo">koko.edu.pl</h1>
        <div className="bubble">{progress.calm ? <p>Wybierz przedmiot i ucz się w swoim tempie.</p> : <StreakStatus />}</div>
      </div>
    </div>
  )
}

/** Czeka na zadania przedmiotów. Po instalacji są już w pamięci telefonu, więc zwykle nic tu nie widać. */
function Loaded({ ids, children }: { ids: string[]; children: ReactNode }) {
  const [state, setState] = useState<'wait' | 'ok' | 'error'>(ids.every(isLoaded) ? 'ok' : 'wait')
  useEffect(() => { Promise.all(ids.map(load)).then(() => setState('ok'), () => setState('error')) }, [])
  if (state === 'ok') return children
  return (
    <main className="results" aria-live="polite">
      <Koko mood={state === 'wait' ? 'peck' : 'oops'} />
      <p>{state === 'wait' ? 'Wczytuję zadania…' : 'Nie udało się wczytać zadań. Sprawdź internet.'}</p>
      {state === 'error' && <button className="primary" onClick={() => location.reload()}>Spróbuj ponownie</button>}
    </main>
  )
}

/** Papier Koko w kolorze fazy. Osobno, żeby co sekundę odświeżał się tylko ten ekran. */
function PomodoroPage() {
  const { phase } = useTimer()
  return <div className="themed tomato" style={{ '--color': COLORS[phase] } as CSSProperties}><TopBar thin={false} /><PomodoroScreen /><DebugPanel /></div>
}

export function App() {
  const path = useSyncExternalStore(subscribe, route)
  useProfile() // odświeża ekran, gdy punkty przyszły z innej karty
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW()
  const subject = subjectOf(path)
  const isReviews = path.split('/')[0] === REVIEW
  const [, topicId, part] = path.split('/')
  const topic = subject?.topics.find(t => t.route === `${subject.id}/${topicId}`)
  const chooses = !!(topic?.intro || topic?.elements) && part !== 'quiz' && part !== 'wprowadzenie'
  const lesson = topic && !chooses

  useEffect(() => {
    const title = topic?.title ?? subject?.title ?? (path.startsWith('azure') ? 'Azure AI-200' : path === 'pomodoro' ? 'Pomodoro' : path.startsWith('biases') ? 'Pułapki myślenia' : undefined)
    document.title = title ? `${title} - koko.edu.pl` : homeTitle
  }, [subject, topic, path])

  const reviews = due(progress.cards, today(), subject).length

  useEffect(() => applyLook(), [path])
  // Wejście do działu odkrywa na mapie tylko ten jeden.
  useEffect(() => { if (topic && !progress.unlocked.includes(topic.route)) save({ unlocked: [...progress.unlocked, topic.route] }) }, [topic])
  useEffect(() => { if (subject) load(subject.id).catch(() => {}) }, [subject]) // zanim uczeń wybierze dział
  useEffect(() => { if (path === 'debug') startDebug() }, [path])

  const page = () => {
    if (isReviews && (reviews > 0 || progress.sessions[path])) return <Loaded key={path} ids={(subject ? [subject] : subjects).map(s => s.id)}><Lesson route={path} back={`#/${subject?.id ?? ''}`} /></Loaded>
    if (path === 'album') return <Album />
    if (path === 'profil') return <Settings tab="poziom" />
    if (path.split('/')[0] === 'ustawienia') return <Settings tab={path.split('/')[1]} />
    if (topic?.elements && part === 'uklad') return <TableScreen topic={topic} back={`#/${topic.route}`} />
    if (topic && chooses) return <TopicPage topic={topic} />
    if (topic) {
      const Part = topic.intro && part === 'wprowadzenie' ? Intro : Lesson
      return <Loaded key={path} ids={[subject!.id]}><Part route={topic.route} topic={topic} back={`#/${subject!.id}`} /></Loaded>
    }
    if (subject) return <WorldMap key={subject.id} subject={subject} />
    return (
      <main>
        <Greeting />
        {needRefresh && (
          <button className="notice" onClick={() => updateServiceWorker(true)}>✨ Jest nowa wersja. Odśwież</button>
        )}
        <Install />
        <nav className={`cards ${progress.profile.wear.layout ?? ''}`}>
          {reviews > 0 && (
            <a className="card wide" href={`#/${REVIEW}`}>
              <span className="card-icon">🧠</span>
              <div><h2>Powtórki: {reviews}</h2><p>Najlepszy moment jest teraz.</p></div>
            </a>
          )}
          <a className="card wide" href="#/ustawienia/maskotka">
            <span className="card-icon">🎽</span>
            <div><h2>Wygląd: {petName()}</h2><p>Do wydania masz ⭐ {progress.profile.points}</p></div>
          </a>
          {subjects.map(s => {
            const medals = s.topics.filter(t => mastery(t, progress.cards).level > 0).length
            return (
              <a key={s.id} className={`card ${s.id}`} href={`#/${s.id}`} style={theme(s)}>
                <span className="card-icon">{s.icon}</span>
                <h2>{s.title}</h2>
                <progress value={medals} max={s.topics.length} aria-label="Działy z medalem" />
                <small>🏅 {medals} z {s.topics.length}</small>
              </a>
            )
          })}
          <a className="card wide" href="#/pomodoro" style={{ '--color': COLORS.focus } as CSSProperties}>
            <span className="card-icon">🍅</span>
            <div><h2>Pomodoro</h2><p>Skupienie i przerwy na zmianę. Punkty za każdą minutę nauki.</p></div>
          </a>
          <a className="card wide" href="#/biases" style={BIASES_THEME}>
            <span className="card-icon">🪤</span>
            <div><h2>Pułapki myślenia</h2><p>{moduleKnown('biases') ? `Pytania, które umiesz: ${moduleKnown('biases')}` : 'Kurs i quiz o tym, jak mózg robi cię w konia.'}</p></div>
          </a>
          <a className="card wide" href="#/azure" style={AZURE_THEME}>
            <span className="card-icon">☁️</span>
            <div><h2>Azure AI-200</h2><p>{moduleKnown('azure') ? `Pytania, które umiesz: ${moduleKnown('azure')}` : 'Egzamin Microsoftu dla dorosłych. Pytania i artykuły po angielsku.'}</p></div>
          </a>
          {!progress.calm && (progress.loot.owned.length > 0 || progress.loot.chests > 0) && (
            <a className="card" href="#/album">
              <span className="card-icon">{progress.loot.chests > 0 ? '📦' : '🎒'}</span>
              <h2>Album</h2>
              <progress value={progress.loot.owned.length} max={collectibles.length} aria-label="Zebrane karty" />
              <small>{progress.loot.chests > 0 ? `Skrzynki: ${progress.loot.chests}` : `🃏 ${progress.loot.owned.length} z ${collectibles.length}`}</small>
            </a>
          )}
        </nav>
      </main>
    )
  }

  if (path.split('/')[0] === 'azure') return <div className="themed" style={AZURE_THEME}><AzureScreen start={path.slice(6)} /><DebugPanel /></div>
  if (path === 'pomodoro') return <PomodoroPage />
  if (path.split('/')[0] === 'biases')
    return (
      <div className="themed pitfalls" style={BIASES_THEME}>
        <TopBar thin={/\/(mix|kurs|quiz)/.test(path)} />
        <Suspense fallback={<main className="results"><Koko mood="peck" /><p>Wczytuję kurs…</p></main>}><BiasesScreen path={path.slice(7)} /></Suspense>
        <DebugPanel />
      </div>
    )
  return <div className={`themed ${subject?.id ?? ''}`} style={theme(subject, topic)}><TopBar thin={!!lesson || isReviews} />{page()}<DebugPanel /></div>
}
