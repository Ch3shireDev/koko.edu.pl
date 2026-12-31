import { useRef } from 'react'
import { subjects } from './content'
import { VERSION, startDebug } from './DebugPanel'
import { Koko } from './Koko'
import { LevelBar, Shop, applyLook } from './Profile'
import { NAME_LENGTH, THEMES, exportProgress, parseBackup, petName, progress, save, useProfile, type Theme } from './progress'
import { ABILITIES, levelOf } from './shop'

const TABS = {
  poziom: ['🏅', 'Poziom'],
  wyglad: ['🎨', 'Wygląd'],
  maskotka: ['🐔', 'Maskotka'],
  nauka: ['📚', 'Nauka'],
  dane: ['💾', 'Dane'],
} as const
type Tab = keyof typeof TABS

const THEME_NAMES: Record<Theme, string> = { auto: '📱 Jak telefon', light: '☀️ Jasny', dark: '🌙 Ciemny' }

function Level() {
  const level = levelOf(useProfile().xp)
  return (
    <>
      <section className="stage-koko"><Koko mood="happy" /><div className="level"><h2>{petName()}</h2><LevelBar /></div></section>
      <h2>Co odblokowujesz</h2>
      <ul className="abilities">
        {ABILITIES.map(([l, text]) => <li key={l} className={level >= l ? '' : 'later'}>{level >= l ? '✅' : '🔒'} <strong>Poziom {l}:</strong> {text}</li>)}
      </ul>
      <p>Punkty dostajesz za zadania, najwięcej za takie, które są dla ciebie w sam raz albo trudne, i za skupienie w Pomodoro. Zakupy nie obniżają poziomu.</p>
    </>
  )
}

function Look() {
  return (
    <>
      <fieldset className="choice">
        <legend>Tryb</legend>
        {THEMES.map(t => (
          <label key={t}>
            <input type="radio" name="theme" defaultChecked={progress.theme === t} onChange={() => { save({ theme: t }); applyLook() }} />
            {THEME_NAMES[t]}
          </label>
        ))}
      </fieldset>
      <h2>Skórki i układ</h2>
      <Shop slots={['paper', 'layout']} />
      <p>Tablica szkolna i Kosmos są zawsze ciemne.</p>
    </>
  )
}

function Mascot() {
  const profile = useProfile()
  return (
    <>
      <Shop slots={['pet', 'hat', 'extra', 'hand']} preview />
      <label className="name">Imię pupila
        <input maxLength={NAME_LENGTH} defaultValue={profile.name} placeholder="Koko" onChange={e => save({ profile: { ...progress.profile, name: e.target.value.trim() } })} />
      </label>
    </>
  )
}

function Study() {
  const advance = (id: string, on: boolean) =>
    save({ advanced: on ? [...progress.advanced, id] : progress.advanced.filter(s => s !== id) })
  return (
    <>
      <label className="switch">
        <input type="checkbox" defaultChecked={progress.calm} onChange={e => save({ calm: e.target.checked })} />
        <span>Tryb spokojny<small>Bez serii dni i skrzynek.</small></span>
      </label>
      <h2>🌶️ Poziom zaawansowany</h2>
      <p>Dokłada najtrudniejsze zadania i działy z rozszerzenia.</p>
      {subjects.map(s => (
        <label key={s.id} className="switch">
          <input type="checkbox" defaultChecked={progress.advanced.includes(s.id)} onChange={e => advance(s.id, e.target.checked)} />
          <span>{s.icon} {s.title}</span>
        </label>
      ))}
    </>
  )
}

function Data() {
  const taps = useRef(0) // pięć stuknięć w wersję włącza tryb testowy
  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([exportProgress()], { type: 'application/json' }))
    a.download = 'koko-postep.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
  }
  const restore = async (input: HTMLInputElement) => {
    const backup = parseBackup((await input.files?.[0]?.text()) ?? '')
    input.value = ''
    if (!backup) return alert('To nie jest kopia postępu z Koko.')
    if (!confirm('Zastąpić obecny postęp tym z pliku? Nie da się tego cofnąć.')) return
    save(backup)
    location.reload()
  }
  return (
    <>
      <h2>Kopia postępu</h2>
      <p>Postęp jest zapisany tylko na tym urządzeniu. Plik z kopią przeniesie go na inne.</p>
      <button className="secondary" onClick={download}>Zapisz do pliku</button>
      <label className="secondary">
        Wczytaj z pliku
        <input type="file" accept="application/json,.json" onChange={e => restore(e.target)} />
      </label>
      {/* Zaktualizuj ten tekst i public/prywatnosc.html, gdy pojawi się serwer albo jakakolwiek usługa z zewnątrz. */}
      <details className="egg">
        <summary><span aria-hidden="true" /> Prywatność</summary>
        <p><strong>Pełna, bo nie mamy serwera.</strong> Nie ma kont, reklam ani śledzenia, a twoje odpowiedzi i postęp nie opuszczają tego urządzenia. Nawet kura nie wie, kim jesteś.</p>
        <p>Pliki strony wysyła GitHub, który jak każdy hosting widzi przy tym adres IP. Jeśli kiedyś coś zmienimy, napiszemy o tym najpierw tutaj i w <a href="/prywatnosc.html"><u>polityce prywatności</u></a>.</p>
      </details>
      <button className="version" onClick={() => { if (++taps.current === 5) startDebug() }}>Wersja {VERSION}</button>
    </>
  )
}

const PAGES: Record<Tab, () => React.ReactNode> = { poziom: Level, wyglad: Look, maskotka: Mascot, nauka: Study, dane: Data }

export function Settings({ tab }: { tab?: string }) {
  const current: Tab = tab && tab in TABS ? (tab as Tab) : 'wyglad'
  const Page = PAGES[current]
  return (
    <main className="settings">
      <header>
        <a className="icon" href="#/" aria-label="Wróć na start">←</a>
        <h1 className="grow">Ustawienia</h1>
        <span>⭐ {useProfile().points}</span>
      </header>
      <nav className="tabs" aria-label="Rozdziały ustawień">
        {(Object.keys(TABS) as Tab[]).map(t => (
          <a key={t} href={`#/ustawienia/${t}`} aria-current={t === current ? 'page' : undefined}><span aria-hidden="true">{TABS[t][0]}</span>{TABS[t][1]}</a>
        ))}
      </nav>
      <Page key={current} />
    </main>
  )
}
