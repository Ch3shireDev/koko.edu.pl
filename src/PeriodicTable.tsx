import { useState } from 'react'
import type { Topic } from './content'
import { TABLE, capital, decimal, element, place, type Element } from './elements'

const KINDS: Record<string, string> = { metal: 'metal', półmetal: 'metalloid', niemetal: 'nonmetal', 'gaz szlachetny': 'noble' }

/** Układ okresowy. Bez `onPick` to mały rysunek z zaznaczonym miejscem, a z nim duża tablica do dotykania. */
export function PeriodicTable({ mark, own, onPick }: { mark?: string; own?: string[]; onPick?: (symbol: string) => void }) {
  const at = (e: Element) => ({ gridColumn: e.column, gridRow: e.row })
  const look = (e: Element) => `${KINDS[e.type]}${e.symbol === mark ? ' mark' : ''}${own && !own.includes(e.symbol) ? ' other' : ''}`
  if (!onPick)
    return (
      <div className="periodic" role="img" aria-label={mark ? `Układ okresowy, zaznaczone miejsce: ${place(element(mark))}` : 'Układ okresowy'}>
        {TABLE.map(e => <i key={e.z} className={look(e)} style={at(e)} />)}
      </div>
    )
  return (
    <div className="scroll">
      <div className="periodic big">
        {TABLE.map(e => (
          <button key={e.z} className={look(e)} style={at(e)} aria-pressed={e.symbol === mark} aria-label={`${e.name}, ${e.z}`} onClick={() => onPick(e.symbol)}>
            <small>{e.z}</small>{e.symbol}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Wszystko o pierwiastku w jednym miejscu. */
export function ElementCard({ symbol, map = true }: { symbol: string; map?: boolean }) {
  const e = element(symbol)
  return (
    <div className="element">
      <div className={`tile ${KINDS[e.type]}`}><small>{e.z}</small><b>{e.symbol}</b><small>{decimal(e.mass)}</small></div>
      <dl>
        <dt>Liczba atomowa</dt><dd>{e.z}</dd>
        <dt>Masa atomowa</dt><dd>{decimal(e.mass)} u</dd>
        <dt>Miejsce</dt><dd>{place(e)}</dd>
        <dt>Rodzaj</dt><dd>{e.type}{e.state && e.type !== 'gaz szlachetny' && `, ${e.state}`}{e.radioactive && ', promieniotwórczy ☢️'}</dd>
        {e.valence && <><dt>El. walencyjne</dt><dd>{e.valence}</dd></>}
      </dl>
      {map && <PeriodicTable mark={symbol} />}
    </div>
  )
}

/** Tablica do przeglądania przed quizem. Pierwiastki z działu są wyraźne, pozostałe przygaszone. */
export function TableScreen({ topic, back }: { topic: Topic; back: string }) {
  const [symbol, setSymbol] = useState(topic.elements![0])
  const e = element(symbol)
  return (
    <main>
      <header>
        <a className="icon" href={back} aria-label="Wróć do działu">←</a>
        <h1 className="grow">Układ okresowy</h1>
      </header>
      <p>Dotknij pierwiastka. Wyraźne są te z działu „{topic.title}”.</p>
      <PeriodicTable mark={symbol} own={topic.elements} onPick={setSymbol} />
      <section className="card" aria-live="polite">
        <h2>{capital(e.name)}</h2>
        <ElementCard symbol={symbol} map={false} />
        <p>{e.fact}</p>
        <p>{e.about}</p>
      </section>
      <a className="primary" href={`#/${topic.route}/quiz`}>Do quizu!</a>
    </main>
  )
}
