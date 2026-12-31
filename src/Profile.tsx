import { COLORS, clock, useTimer } from 'pomodoro'
import { useState } from 'react'
import { Koko } from './Koko'
import { progress, save, useProfile, type Profile as Data } from './progress'
import { ITEMS, SLOTS, buy, canBuy, levelOf, titleOf, toggle, xpFor, type Item, type Slot } from './shop'

/** Papier i tryb zmieniają zmienne CSS całej strony, więc siedzą na <html>. */
export const applyLook = (paper = progress.profile.wear.paper) => {
  document.documentElement.dataset.paper = paper ?? ''
  document.documentElement.dataset.theme = progress.theme
}

export function LevelBar() {
  const { xp } = progress.profile
  const level = levelOf(xp)
  const from = xpFor(level)
  const to = xpFor(level + 1)
  return (
    <>
      <strong>Poziom {level}: {titleOf(level)}</strong>
      <progress value={xp - from} max={to - from} aria-label="Postęp do następnego poziomu" />
      <small>Do poziomu {level + 1} brakuje ⭐ {to - xp}</small>
    </>
  )
}

/** Czas z Pomodoro poza jego ekranem. W lekcji nie jest linkiem, jak cały pasek. */
function TimerChip({ thin }: { thin: boolean }) {
  const { phase, seconds, started } = useTimer()
  if ((phase === 'focus' && !started) || location.hash === '#/pomodoro') return null
  const text = `${phase === 'focus' ? '🍅' : '☕'} ${clock(seconds)}`
  const style = { background: COLORS[phase] }
  return thin ? <span className="chip" style={style}>{text}</span> : <a className="chip" style={style} href="#/pomodoro" aria-label={`Pomodoro ${clock(seconds)}`}>{text}</a>
}

/** Stały pasek u góry każdego ekranu. W lekcji jest cienki i nie jest linkiem, żeby przypadkiem z niej nie wyjść. */
export function TopBar({ thin }: { thin: boolean }) {
  const { xp } = useProfile()
  const level = levelOf(xp)
  const from = xpFor(level)
  const to = xpFor(level + 1)
  const content = (
    <>
      <strong key={level} className="pop">Poziom {level}</strong>
      <progress className="grow" value={xp - from} max={to - from} aria-label="Postęp do następnego poziomu" />
      <span><span className="more">jeszcze </span>⭐ {to - xp}</span>
    </>
  )
  if (thin) return <div className="top thin">{content}<TimerChip thin /></div>
  return (
    <div className="top">
      <a href="#/profil">{content}</a>
      <TimerChip thin={false} />
      <a className="icon" href="#/ustawienia" aria-label="Ustawienia">⚙️</a>
    </div>
  )
}

/** Sklep z wyglądem: jedyne miejsce, w którym wydaje się punkty z zadań. `preview` pokazuje dużą Koko do przymierzania. */
export function Shop({ slots, preview }: { slots: Slot[]; preview?: boolean }) {
  const profile = useProfile()
  const [slot, setSlot] = useState(slots[0])
  const [tried, setTried] = useState<Item | null>(null)
  const level = levelOf(profile.xp)

  const update = (next: Data) => {
    save({ profile: next })
    setTried(null)
    applyLook()
  }
  const tryOn = (i: Item) => {
    const next = tried?.id === i.id ? null : i
    setTried(next)
    applyLook(next?.slot === 'paper' ? next.id : undefined)
  }
  const wear = tried ? { ...profile.wear, [tried.slot]: tried.id } : profile.wear
  const owned = tried && profile.owned.includes(tried.id)

  return (
    <div className="shop">
      {preview && <section className="stage-koko"><Koko key={tried?.id ?? 'bez'} mood={tried ? 'cheer' : 'happy'} wear={wear} /><p>Dotknij rzeczy, żeby ją przymierzyć.</p></section>}
      <div className="slots" role="group" aria-label="Rodzaj rzeczy">
        {slots.map(s => (
          <button key={s} aria-pressed={s === slot} onClick={() => { setSlot(s); setTried(null); applyLook() }}>{SLOTS[s]}</button>
        ))}
      </div>
      <div className="album">
        {ITEMS.filter(i => i.slot === slot).map(i => {
          const has = profile.owned.includes(i.id)
          return (
            <button key={i.id} aria-pressed={tried?.id === i.id} className={has ? '' : 'missing'} onClick={() => tryOn(i)}>
              {i.icon ? <span>{i.icon}</span> : <Koko wear={{ ...(slot === 'pet' ? {} : { pet: profile.wear.pet }), [slot]: i.id }} />}
              <small>{i.title}</small>
              <small>{profile.wear[slot] === i.id ? '✓ Używasz' : has ? 'Masz' : level < i.level ? `🔒 Poziom ${i.level}` : `⭐ ${i.price}`}</small>
            </button>
          )
        })}
      </div>
      {tried && (
        <div className="buy">
          {owned ? (
            <button className="primary" onClick={() => update(toggle(profile, tried))}>{profile.wear[tried.slot] === tried.id ? 'Zdejmij' : 'Użyj'}: {tried.title}</button>
          ) : (
            <button className="primary" disabled={!canBuy(profile, tried)} onClick={() => update(buy(profile, tried))}>
              {level < tried.level ? `Od poziomu ${tried.level}` : profile.points < tried.price ? `Brakuje ⭐ ${tried.price - profile.points}` : `Kup za ⭐ ${tried.price}`}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
