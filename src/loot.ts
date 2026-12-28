import { collectibles, type Collectible, type Rarity } from './content'
import type { Loot } from './progress'

export const RARITIES: Record<Rarity, { name: string; chance: number; crystals: number }> = {
  common: { name: 'Zwykła', chance: 60, crystals: 5 },
  rare: { name: 'Rzadka', chance: 28, crystals: 15 },
  epic: { name: 'Epicka', chance: 10, crystals: 50 },
  legendary: { name: 'Legendarna', chance: 2, crystals: 150 },
}
/** Co najmniej epicka trafia się najpóźniej w tylu skrzynkach. */
export const PITY = 10
export const price = (c: Collectible) => RARITIES[c.rarity].crystals * 4

/** Otwiera skrzynkę. Powtórzona karta zamienia się w kryształy. */
export function openChest(loot: Loot, random = Math.random) {
  const all = Object.keys(RARITIES) as Rarity[]
  const pool = loot.pity >= PITY - 1 ? all.slice(2) : all
  let roll = random() * pool.reduce((sum, r) => sum + RARITIES[r].chance, 0)
  const rarity = pool.find(r => (roll -= RARITIES[r].chance) < 0)!
  const cards = collectibles.filter(c => c.rarity === rarity)
  const card = cards[Math.floor(random() * cards.length)]
  const crystals = loot.owned.includes(card.id) ? RARITIES[rarity].crystals : 0
  return {
    card,
    crystals,
    loot: {
      chests: loot.chests - 1,
      pity: rarity === 'epic' || rarity === 'legendary' ? 0 : loot.pity + 1,
      crystals: loot.crystals + crystals,
      owned: crystals ? loot.owned : [...loot.owned, card.id],
    },
  }
}

export function buy(loot: Loot, card: Collectible): Loot {
  if (loot.owned.includes(card.id) || loot.crystals < price(card)) return loot
  return { ...loot, crystals: loot.crystals - price(card), owned: [...loot.owned, card.id] }
}
