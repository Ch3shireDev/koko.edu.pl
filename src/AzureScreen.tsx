import { useEffect, useRef, useState } from 'react'
import { handle } from './azure'
import { LessonHeader } from './LessonBar'
import { TopBar } from './Profile'

/** Lokalnie: VITE_AZURE=http://localhost:<port> */
const AZURE = import.meta.env.VITE_AZURE ?? 'https://azure.koko.edu.pl'
/** Kolory z :root w style.css. Azure maluje nimi swoje ekrany, więc zmiana motywu działa tam od razu. */
const COLORS = ['--card', '--ink', '--text', '--muted', '--line', '--good', '--good-bg', '--bad', '--bad-bg']

type View = { hash: string; title: string; home: boolean }
type Lesson = { value: number; max: number; combo: number; hit: boolean; points: number }

const colors = () => {
  const style = getComputedStyle(document.documentElement)
  return Object.fromEntries(COLORS.map(name => [name, style.getPropertyValue(name)]))
}

/**
 * Azure AI-200 jako moduł Koko. Pytania i artykuły pokazuje osobna aplikacja w ramce (repozytorium azure),
 * a paski, combo, punkty, poziom i powtórki są stąd, więc każda ich zmiana w Koko działa też tutaj.
 */
export function AzureScreen({ start }: { start: string }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [src] = useState(`${AZURE}/?koko#/${start}`)
  const [view, setView] = useState<View>({ hash: '', title: 'Azure AI-200', home: true })
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [status, setStatus] = useState<'wait' | 'ok' | 'error'>('wait')

  useEffect(() => {
    const timer = setTimeout(() => setStatus(s => (s === 'wait' ? 'error' : s)), 8000)
    const listen = ({ data, origin, source }: MessageEvent) => {
      if (origin !== AZURE || source !== frame.current?.contentWindow) return
      setStatus('ok')
      if (data?.type === 'view') {
        setView(data)
        // Adres pamięta miejsce w Azure, a historię prowadzi sama ramka.
        history.replaceState(history.state, '', `#/azure${String(data.hash).replace(/^#/, '')}`)
      } else if (data?.type === 'lesson') setLesson(data.lesson)
      else if (typeof data?.id === 'string')
        // Na błędną wiadomość też odpowiadamy, żeby Azure na nią nie czekało.
        frame.current!.contentWindow!.postMessage({ id: data.id, ...(handle(data) ?? { error: true }), colors: colors() }, AZURE)
    }
    addEventListener('message', listen)
    return () => { clearTimeout(timer); removeEventListener('message', listen) }
  }, [])

  const home = () => frame.current?.contentWindow?.postMessage({ go: '#/' }, AZURE)

  return (
    <>
      <TopBar thin={!!lesson} />
      <main className={`module ${lesson ? 'lesson' : ''}`}>
        {lesson ? <LessonHeader {...lesson} exit={<button className="icon" onClick={home} aria-label="Wyjdź z lekcji">✕</button>} /> : (
          <header>
            {view.home ? <a className="icon" href="#/" aria-label="Wróć do przedmiotów">←</a> : <button className="icon" onClick={home} aria-label="Wróć do działów">←</button>}
            <h1 className="grow">{view.title}</h1>
          </header>
        )}
        {status === 'error' && <p className="notice">Nie udało się wczytać Azure. Sprawdź internet i otwórz jeszcze raz.</p>}
        <iframe ref={frame} src={src} title="Azure AI-200" />
      </main>
    </>
  )
}
