import { useState } from 'react'
import { collectibles, type Collectible } from './content'
import { PITY, RARITIES, buy, openChest, price } from './loot'
import { Koko } from './Koko'
import { progress, save } from './progress'
import { RichText } from './RichText'

/** Przycisk skrzynki, który po otwarciu pokazuje kartę. */
export function Chest({ onOpen }: { onOpen?: () => void }) {
  const [prize, setPrize] = useState<ReturnType<typeof openChest> | null>(null)
  const [opening, setOpening] = useState(false)
  const { chests } = progress.loot
  const open = () => {
    const result = openChest(progress.loot)
    save({ loot: result.loot })
    // Nagroda jest już zapisana, a Koko ma chwilę na rozdziobanie skrzynki.
    setPrize(null)
    setOpening(true)
    setTimeout(() => {
      setOpening(false)
      setPrize(result)
      onOpen?.()
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1100)
  }
  return (
    <div aria-live="polite">
      {opening && <div className="hatch"><Koko mood="peck" /><span>📦</span></div>}
      {prize && (
        <div key={progress.loot.chests} ref={el => { el?.scrollIntoView({ block: 'center' }) }}>
          <CardView card={prize.card} note={prize.crystals ? `Już ją masz: +${prize.crystals} 💎` : 'Nowa karta!'} />
        </div>
      )}
      {chests > 0 && !opening && <button className="primary chest" onClick={open}>📦 Otwórz skrzynkę{chests > 1 && ` (${chests})`}</button>}
    </div>
  )
}

function CardView({ card, note }: { card: Collectible; note?: string }) {
  return (
    <div className={`prize ${card.rarity}`}>
      <span className="prize-icon">{card.icon}</span>
      <div>
        <small>{RARITIES[card.rarity].name}{note && ` · ${note}`}</small>
        <h2>{card.title}</h2>
        <p><RichText text={card.text} /></p>
      </div>
    </div>
  )
}

export function Album() {
  const [selected, setSelected] = useState<Collectible | null>(null)
  const [, setVersion] = useState(0)
  const redraw = () => setVersion(v => v + 1)
  const { owned, crystals } = progress.loot
  const has = (c: Collectible) => owned.includes(c.id)
  return (
    <main>
      <header>
        <a className="icon" href="#/" aria-label="Wróć na start">←</a>
        <h1 className="grow">Album</h1>
        <span>{owned.length}/{collectibles.length}</span>
        <span>💎 {crystals}</span>
      </header>
      <Chest onOpen={redraw} />
      {selected && (has(selected) ? (
        <CardView card={selected} />
      ) : (
        <div className={`prize ${selected.rarity}`}>
          <span className="prize-icon">❔</span>
          <div className="grow">
            <small>{RARITIES[selected.rarity].name}</small>
            <h2>Jeszcze nie odkryta</h2>
            {crystals >= price(selected) ? (
              <button className="primary" onClick={() => { save({ loot: buy(progress.loot, selected) }); redraw() }}>Odkryj za {price(selected)} 💎</button>
            ) : (
              <p>Trafisz ją w skrzynce albo odkryjesz za {price(selected)} 💎.</p>
            )}
          </div>
        </div>
      ))}
      <div className="album">
        {collectibles.map(c => (
          <button key={c.id} className={`${c.rarity} ${has(c) ? '' : 'missing'}`} aria-pressed={selected === c} onClick={() => { setSelected(c); scrollTo(0, 0) }}>
            <span>{has(c) ? c.icon : '❔'}</span>
            <small>{has(c) ? c.title : RARITIES[c.rarity].name}</small>
          </button>
        ))}
      </div>
      <h2>Jak działają skrzynki?</h2>
      <p>
        Skrzynkę dostajesz za lekcję z nowymi zadaniami lub powtórkami w terminie, gdy masz co najmniej 50% za pierwszym razem.
        Szanse: {Object.values(RARITIES).map(r => `${r.name.toLowerCase()} ${r.chance}%`).join(', ')}.
        Najpóźniej co {PITY}. skrzynka ma kartę epicką lub legendarną. Powtórzone karty zamieniają się w kryształy.
        Kryształów nie da się kupić za pieniądze.
      </p>
    </main>
  )
}
