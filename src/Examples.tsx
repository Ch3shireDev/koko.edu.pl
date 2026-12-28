import { lazy, Suspense, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { toQuestion, type Example, type Question, type Topic } from './content'
import { debug } from './debug'
import { FigureView } from './FigureView'
import { Koko } from './Koko'
import { leaveTo } from './nav'
import { visibleLength } from './length'
import { petName, progress, save } from './progress'
import { RichText } from './RichText'
import { INTRO_POINTS, earn } from './shop'

export function Choices({ question, picked, onPick }: { question: Question; picked: number | null; onPick: (i: number) => void }) {
  const answered = picked !== null
  return (
    <div className="options">
      {question.options.map((option, i) => (
        <button
          key={i}
          disabled={answered}
          data-right={(debug.answers && i === question.correct) || undefined}
          className={!answered ? '' : i === question.correct ? 'right' : i === picked ? 'bad' : 'dim'}
          onClick={() => onPick(i)}
        >
          <span><RichText text={option} /></span>
        </button>
      ))}
    </div>
  )
}

/** Własne klawisze zamiast klawiatury systemowej, która zasłania pół ekranu. Klawiatura komputera też działa. */
export function Keypad({ question, onSubmit }: { question: Question; onSubmit: (text: string) => void }) {
  const [text, setText] = useState('')
  const keys = question.keys!
  const press = (key: string) => setText(t => (t.length < 5 ? t + key : t))
  const erase = () => setText(t => t.slice(0, -1))
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const key = e.key === '.' ? ',' : e.key
      if (keys.includes(key)) press(key)
      else if (key === 'Backspace') erase()
      else if (key === 'Enter' && text) { e.preventDefault(); onSubmit(text) }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [text])
  return (
    <div className="keypad">
      <output aria-label="Twoja odpowiedź">{text || (debug.answers ? question.options[0] : '…')}</output>
      <div className={keys.length > 9 ? 'keys digits' : 'keys'}>
        {keys.map(key => <button key={key} onClick={() => press(key)}>{key}</button>)}
        <button aria-label="Usuń ostatni znak" onClick={erase}>⌫</button>
      </div>
      <button className="primary" disabled={!text} onClick={() => onSubmit(text)}>Sprawdź</button>
    </div>
  )
}

/** Układanie elementów po kolei: stuknięcie dokłada element do ułożonych, a stuknięcie ułożonego go cofa. */
export function Order({ question, answered, onSubmit }: { question: Question; answered: boolean; onSubmit: (text: string) => void }) {
  const [placed, setPlaced] = useState<string[]>([])
  const order = question.order!
  // Po odpowiedzi options[1] to kolejność ucznia, jeśli była błędna.
  const own = answered && question.options[1] !== 'błąd' ? question.options[1].split('\n') : order
  const rows = answered ? order : [...placed, ...question.tiles!.filter(t => !placed.includes(t))]
  // Panel z wyjaśnieniem zasłania dół listy, więc po błędzie przewijamy do poprawnej kolejności.
  useEffect(() => { if (answered && own !== order) scrollTo(0, document.documentElement.scrollHeight) }, [answered])
  return (
    <div className={order.every(item => item.length < 5) ? 'options order short' : 'options order'}>
      <small role="status">
        {answered ? 'Poprawna kolejność:' : placed.length ? `Ułożone: ${placed.length} z ${order.length}. Stuknij ułożony, żeby go cofnąć.` : 'Stukaj po kolei, od pierwszego do ostatniego.'}
      </small>
      {rows.map((item, i) => {
        const on = answered || i < placed.length
        return (
          <button
            key={item}
            disabled={answered}
            aria-pressed={on}
            data-right={(debug.answers && !on && item === order[placed.length]) || undefined}
            className={answered && own[i] === item ? 'right' : ''}
            onClick={() => setPlaced(on ? placed.filter(p => p !== item) : [...placed, item])}
          >
            <b>{on && i + 1}</b>
            {question.code ? <code style={{ paddingLeft: `${item.search(/\S/) + 2}ch` }}>{item.trim()}</code> : <span><RichText text={item} /></span>}
            {answered && own[i] !== item && <small>u ciebie {own.indexOf(item) + 1}.</small>}
          </button>
        )
      })}
      {!answered && <button className="primary" disabled={placed.length < order.length} onClick={() => onSubmit(placed.join('\n'))}>Sprawdź</button>}
    </div>
  )
}

/** Odpowiedź i jej uzasadnienie. Zalicza się tylko dobra para, ale po sprawdzeniu widać, która część była zła. */
export function Because({ question, answered, onSubmit }: { question: Question; answered: boolean; onSubmit: (text: string) => void }) {
  const [picked, setPicked] = useState<string[]>([])
  const right = question.options[0].split('\n')
  // Po odpowiedzi options[1] to wybór ucznia, jeśli był błędny.
  const own = answered && question.options[1] !== 'błąd' ? question.options[1].split('\n') : right
  // Panel z wyjaśnieniem zasłania dół listy, więc po błędzie przewijamy do poprawnej pary.
  useEffect(() => { if (answered && own !== right) scrollTo(0, document.documentElement.scrollHeight) }, [answered])
  return (
    <div className="options because">
      {question.parts!.map((part, i) => (
        <div key={i} role="group" aria-label={i ? 'Uzasadnienie' : 'Odpowiedź'} className={!answered && part.every(o => o.length < 14) ? 'short' : ''}>
          {i > 0 && <small>ponieważ</small>}
          {part.map(option => (
            <button
              key={option}
              disabled={answered}
              aria-pressed={answered ? own[i] === option : picked[i] === option}
              data-right={(debug.answers && option === right[i]) || undefined}
              className={!answered ? '' : option === right[i] ? 'right' : option === own[i] ? 'bad' : 'dim'}
              onClick={() => setPicked(i ? [picked[0], option] : [option, picked[1]])}
            >
              <span><RichText text={option} /></span>
            </button>
          ))}
        </div>
      ))}
      {!answered && <button className="primary" disabled={!picked[0] || !picked[1]} onClick={() => onSubmit(picked.join('\n'))}>Sprawdź</button>}
    </div>
  )
}

/** Czas na przeczytanie wyjaśnienia. Po błędzie dłuższy, ale nigdy tak długi, żeby zniechęcał. */
export const readingTime = (explanation: string, ok: boolean) => {
  const ms = visibleLength(explanation) * 30
  return ok ? Math.min(2000, Math.max(800, ms / 2)) : Math.min(5000, Math.max(2000, ms))
}

/** Przycisk „Dalej”, który najpierw chwilę się „ładuje”, żeby uczeń zdążył przeczytać wyjaśnienie. */
export function NextButton({ wait, onClick, children }: { wait: number; onClick: () => void; children: string }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), debug.noWait ? 0 : wait)
    return () => clearTimeout(timer)
  }, [])
  return (
    <button className={ready ? 'primary' : 'primary loading'} disabled={!ready} onClick={onClick} style={{ '--wait': `${wait}ms` } as CSSProperties}>
      <span>{ready ? children : `${petName()} szykuje dalszy ciąg…`}</span>
    </button>
  )
}

export function Steps({ steps }: { steps: string[] }) {
  return <ol className="steps">{steps.map(step => <li key={step}><span><RichText text={step} /></span></li>)}</ol>
}

// Scenki to ozdoba: gdy się nie wczytają, zostaje zwykła Koko.
const Scene = lazy(() => import('./Scene').catch(() => ({ default: (_: { subject: string }) => <Koko mood="think" /> })))
export const BusyKoko = ({ route }: { route: string }) => <Suspense fallback={<Koko mood="think" />}><Scene subject={route.split('/')[0]} /></Suspense>

/** Wprowadzenie do działu: przykład krok po kroku, a po nim podobny z luką. Nie wpływa na powtórki. */
export function Intro({ topic, back }: { topic: Topic; back: string }) {
  const examples = topic.examples!
  const quiz = `#/${topic.route}/quiz`
  const reward = examples.length * INTRO_POINTS
  const [at, setAt] = useState({ example: 0, step: 0, hits: 0 })
  const [paid] = useState(progress.intros.includes(topic.route))
  const example = examples[at.example]

  if (!example) {
    const all = at.hits === examples.length
    return (
      <main className="results">
        <Koko mood={all ? 'cool' : 'happy'} />
        <h1>📖 Wprowadzenie za tobą!</h1>
        {all && !paid && <p className="score">⭐ +{reward}</p>}
        <p>{all ? 'Wszystkie luki uzupełnione. Czas sprawdzić się w zadaniach.' : `Luki: ${at.hits} z ${examples.length}.${paid ? '' : ` Za komplet dostaniesz ⭐ ${reward}.`}`}</p>
        <a className="primary" href={quiz} onClick={leaveTo(quiz)}>Do quizu!</a>
        {!all && <button className="secondary" onClick={() => setAt({ example: 0, step: 0, hits: 0 })}>Przejdź jeszcze raz</button>}
        <a className="secondary" href={back} onClick={leaveTo(back)}>Wróć na mapę</a>
      </main>
    )
  }

  const trying = at.step >= example.steps.length
  const last = at.step === example.steps.length - 1
  const answered = (hit: boolean) => {
    const hits = at.hits + (hit ? 1 : 0)
    if (hits === examples.length && !progress.intros.includes(topic.route))
      save({ intros: [...progress.intros, topic.route], profile: earn(progress.profile, reward) })
    setAt({ example: at.example + 1, step: 0, hits })
  }
  return (
    <main className="lesson intro">
      <header>
        <a className="icon" href={back} onClick={leaveTo(back)} aria-label="Wyjdź z wprowadzenia">✕</a>
        <progress className="grow" value={at.example + (trying ? 0.5 : 0)} max={examples.length} aria-label="Postęp wprowadzenia" />
        <span>📖 {at.example + 1} z {examples.length}</span>
      </header>
      {trying ? (
        <Try key={at.example} route={topic.route} example={example} last={at.example + 1 === examples.length} onNext={answered} />
      ) : (
        <>
          <small className="label">Przykład: {example.title}</small>
          <h1 className="question"><RichText text={example.problem} /></h1>
          {example.figure && <FigureView figure={example.figure} />}
          <Steps steps={example.steps.slice(0, at.step + 1)} />
          <div className="perch" aria-hidden="true"><div><BusyKoko route={topic.route} /></div></div>
          <button className="primary" onClick={() => setAt({ ...at, step: at.step + 1 })}>{last ? 'Teraz ja' : 'Następny krok'}</button>
          <a className="secondary" href={quiz} onClick={leaveTo(quiz)}>Pomiń, od razu quiz</a>
        </>
      )}
    </main>
  )
}

function Try({ route, example, last, onNext }: { route: string; example: Example; last: boolean; onNext: (hit: boolean) => void }) {
  const [picked, setPicked] = useState<number | null>(null)
  const { problem, steps, ...rest } = example.try
  const question = useMemo(() => toQuestion({ id: example.title, level: 2, question: problem, ...rest }), [example])
  const ok = picked === question.correct
  return (
    <>
      <small className="label">Teraz ty: uzupełnij ostatni krok</small>
      <h1 className="question"><RichText text={problem} /></h1>
      {example.try.figure && <FigureView figure={example.try.figure} />}
      <Steps steps={steps} />
      <div className="perch" aria-hidden="true"><div>{picked === null && <BusyKoko route={route} />}</div></div>
      <Choices question={question} picked={picked} onPick={setPicked} />
      <footer className={picked === null ? '' : ok ? 'ok' : 'no'} aria-live="polite">
        {picked !== null && (
          <>
            <Koko mood={ok ? 'cheer' : 'oops'} />
            <h2>{ok ? 'Dobrze!' : 'Jeszcze nie. Zobacz dlaczego:'}</h2>
            <p><RichText text={question.explanation} /></p>
            <NextButton wait={readingTime(question.explanation, ok)} onClick={() => onNext(ok)}>{last ? 'Koniec wprowadzenia' : 'Następny przykład'}</NextButton>
          </>
        )}
      </footer>
    </>
  )
}
