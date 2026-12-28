import { useRef, useState } from 'react'
import { subjects } from './content'
import { debug, log, saveDebug, stopDebug } from './debug'
import { earn } from './shop'
import { exportProgress, parseBackup, progress, reset, save, today } from './progress'

export const VERSION = __VERSION__

addEventListener('error', e => log('BŁĄD', { message: e.message, stack: e.error?.stack?.slice(0, 600) }))
addEventListener('unhandledrejection', e => log('BŁĄD', { message: String(e.reason) }))

export function startDebug() {
  if (!debug.on) saveDebug({ on: true, backup: exportProgress() })
  location.replace('#/')
  location.reload()
}

/** Wszystko, co potrzebne, żeby odtworzyć sytuację bez pytania o szczegóły. */
function snapshot(note: string) {
  const path = decodeURIComponent(location.hash)
  const session = progress.sessions[path.replace(/^#!?\/?|\/quiz$/g, '')]
  return {
    uwaga: note,
    czas: new Date().toISOString(),
    wersja: VERSION,
    adres: path,
    ekran: document.querySelector('main')?.innerText.slice(0, 1500),
    zadanie: session?.questions[session.index],
    lekcja: session && { ...session, questions: session.questions.map(q => `${q.id} (poziom ${q.level})`) },
    zdarzenia: debug.events.slice(-40),
    postep: { ...progress, sessions: Object.keys(progress.sessions) },
    dzien: { numer: today(), przesuniecie: debug.days },
    urzadzenie: {
      przegladarka: navigator.userAgent, ekran: `${innerWidth}x${innerHeight}`, online: navigator.onLine,
      zainstalowana: matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches, ciemny: matchMedia('(prefers-color-scheme: dark)').matches,
    },
  }
}

export function DebugPanel() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [note, setNote] = useState('')
  const [info, setInfo] = useState('')
  const [, redraw] = useState(0)
  if (!debug.on) return null

  const update = (change: Parameters<typeof saveDebug>[0], message = '') => {
    saveDebug(change)
    setInfo(message)
    redraw(n => n + 1)
  }
  const add = () => {
    update({ reports: [...debug.reports, snapshot(note)] }, 'Zapisane. Możesz testować dalej.')
    setNote('')
  }
  const text = () => JSON.stringify(debug.reports, null, 1)
  const copy = () => navigator.clipboard.writeText(text()).then(
    () => setInfo('Skopiowane. Wklej to do Claude.'),
    () => setInfo('Nie udało się skopiować. Użyj pliku.'),
  )
  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text()], { type: 'application/json' }))
    a.download = `koko-zgloszenia-${new Date().toISOString().slice(0, 16).replace(':', '')}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
  }
  // Narzędzia zmieniają postęp, więc strona wczytuje się od nowa z nowym stanem.
  const apply = (change: () => void) => () => { change(); location.reload() }
  const quit = (restore: boolean) => apply(() => {
    const backup = restore && debug.backup ? parseBackup(debug.backup) : null
    if (backup) save(backup)
    stopDebug()
  })
  const n = debug.reports.length

  return (
    <>
      <button className="bug" aria-label="Zgłoś sytuację" onClick={() => { setInfo(''); dialog.current?.showModal() }}>🐞{n > 0 && <small>{n}</small>}</button>
      <dialog ref={dialog} className="debug">
        <header><h2 className="grow">Tryb testowy</h2><button className="icon" aria-label="Zamknij" onClick={() => dialog.current?.close()}>✕</button></header>
        <label>
          Co się nie podoba?
          <textarea rows={3} value={note} onChange={e => setNote(e.target.value)} placeholder="Np. po egzaminie wróciłem do tego samego testu" />
        </label>
        <button className="primary" onClick={add}>Zapisz uwagę z tego ekranu</button>
        <p role="status">{info || `Zapisane uwagi: ${n}`}</p>
        {n > 0 && (
          <>
            <button className="secondary" onClick={copy}>Kopiuj wszystkie</button>
            <button className="secondary" onClick={download}>Pobierz plik</button>
            <button className="secondary" onClick={() => confirm('Usunąć zapisane uwagi?') && update({ reports: [] })}>Wyczyść uwagi</button>
          </>
        )}
        <h3>Narzędzia</h3>
        <label className="calm"><input type="checkbox" checked={debug.answers} onChange={e => update({ answers: e.target.checked })} />Pokazuj poprawne odpowiedzi</label>
        <label className="calm"><input type="checkbox" checked={debug.noWait} onChange={e => update({ noWait: e.target.checked })} />Bez czekania na „Dalej”</label>
        <button className="secondary" onClick={apply(() => save({ unlocked: subjects.flatMap(s => s.topics.map(t => t.route)) }))}>Odsłoń całą mapę</button>
        <button className="secondary" onClick={apply(() => saveDebug({ days: debug.days + 1 }))}>Przeskocz o dzień (teraz +{debug.days})</button>
        <button className="secondary" onClick={apply(() => save({ loot: { ...progress.loot, chests: progress.loot.chests + 1 } }))}>Dodaj skrzynkę</button>
        <button className="secondary" onClick={apply(() => save({ profile: earn(progress.profile, 5000) }))}>Dodaj 5000 punktów</button>
        <button className="secondary" onClick={apply(reset)}>Zacznij jako nowy uczeń</button>
        <h3>Koniec testów</h3>
        <p>Niewysłane uwagi znikną.</p>
        <button className="secondary" onClick={quit(true)}>Wyłącz i przywróć postęp sprzed testów</button>
        <button className="secondary" onClick={quit(false)}>Wyłącz i zostaw obecny postęp</button>
      </dialog>
    </>
  )
}
