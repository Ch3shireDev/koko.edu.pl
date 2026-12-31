import { Pomodoro, useTimer } from 'pomodoro'
import 'pomodoro/pomodoro.css'
import { Koko } from './Koko'
import { MINUTE_POINTS, lastFocus } from './pomodoro'

/** Minutnik z repozytorium pomodoro na papierze Koko. Punkty liczy src/pomodoro.ts, także poza tym ekranem. */
export function PomodoroScreen() {
  const { phase, running } = useTimer()
  const rest = phase !== 'focus'
  return (
    <main>
      <header>
        <a className="icon" href="#/" aria-label="Wróć do przedmiotów">←</a>
        <h1 className="grow">Pomodoro</h1>
      </header>
      <div className="hello">
        <Koko key={phase} mood={rest ? 'cheer' : 'happy'} />
        <div className="bubble" aria-live="polite">
          {rest && lastFocus ? <p><strong>Dobra robota! ⭐ +{lastFocus.reward}{lastFocus.chest && ' i 📦'}</strong><br />Teraz odpocznij.</p>
            : rest ? <p>Odpocznij: wstań, rozprostuj się, popatrz w dal.</p>
            : running ? <p>Skup się na nauce, ja pilnuję czasu. Możesz też robić zadania w Koko.</p>
            : <p>Wybierz, czego się uczysz, i włącz czas. Minuta skupienia to ⭐ {MINUTE_POINTS}.</p>}
        </div>
      </div>
      <Pomodoro />
    </main>
  )
}
