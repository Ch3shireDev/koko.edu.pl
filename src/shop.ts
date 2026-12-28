import type { Profile } from './progress'

export type Slot = 'pet' | 'hat' | 'extra' | 'hand' | 'paper' | 'layout'
/** `icon` mają rzeczy, których nie widać na Koko. */
export type Item = { id: string; slot: Slot; title: string; price: number; level: number; icon?: string }

export const SLOTS: Record<Slot, string> = {
  pet: 'Pupil', hat: 'Czapki', extra: 'Dodatki', hand: 'W skrzydle', paper: 'Papier', layout: 'Układ',
}

const item = (slot: Slot, id: string, title: string, price: number, level = 1, icon?: string): Item => ({ slot, id, title, price, level, icon })
export const ITEMS: Item[] = [
  item('hat', 'bow', 'Kokarda', 800),
  item('hat', 'cap', 'Czapka z daszkiem', 1500),
  item('hat', 'winter', 'Czapka zimowa', 2000),
  item('hat', 'grad', 'Biret', 4000, 3),
  item('hat', 'wizard', 'Kapelusz maga', 6000, 4),
  item('hat', 'crown', 'Korona', 12000, 6),
  item('extra', 'bowtie', 'Muszka', 800),
  item('extra', 'glasses', 'Okulary', 1500),
  item('extra', 'scarf', 'Szalik', 2000),
  item('extra', 'medal', 'Medal', 5000, 3),
  item('hand', 'pencil', 'Ołówek', 1000),
  item('hand', 'magnifier', 'Lupa', 2500, 2),
  item('hand', 'flask', 'Kolba', 3000, 2),
  item('paper', 'lines', 'Linie', 1000, 2, '📄'),
  item('paper', 'dots', 'Kropki', 1000, 2, '🫧'),
  item('paper', 'board', 'Tablica szkolna', 4000, 2, '🟩'),
  item('paper', 'space', 'Kosmos', 6000, 2, '🌌'),
  // Po jednej odmianie na poziom, żeby każdy kolejny dawał nowego pupila.
  item('pet', 'chick', 'Pisklę', 1500, 2),
  item('pet', 'greenleg', 'Zielononóżka', 3000, 3),
  item('pet', 'blue', 'Błękitna', 4000, 4),
  item('pet', 'black', 'Czarna', 5000, 5),
  item('pet', 'rooster', 'Kogut', 8000, 6),
  item('layout', 'list', 'Lista', 1500, 4, '☰'),
  item('layout', 'big', 'Duże karty', 1500, 4, '🔳'),
]

/** Co odblokowują kolejne poziomy profilu. */
export const FREEZE_LEVEL = 7
export const ABILITIES: [level: number, text: string][] = [
  [1, 'Imię i ubieranie pupila'],
  [2, 'Pisklę i zmiana papieru w całej aplikacji'],
  [3, 'Zielononóżka'],
  [4, 'Błękitna i zmiana układu ekranu startowego'],
  [5, 'Czarna'],
  [6, 'Kogut'],
  [FREEZE_LEVEL, 'Trzecie zamrożenie serii w zapasie'],
]

const TITLES = ['Pisklak', 'Podlotek', 'Odkrywca', 'Badacz', 'Znawca', 'Ekspert', 'Mistrz', 'Geniusz', 'Legenda']
export const titleOf = (level: number) => TITLES[Math.min(level, TITLES.length) - 1]

/** Suma punktów potrzebna na dany poziom. Każdy kolejny kosztuje o jedną-dwie lekcje więcej. */
export const xpFor = (level: number) => 750 * level * (level - 1)
export function levelOf(xp: number) {
  let level = 1
  while (xp >= xpFor(level + 1)) level++
  return level
}

/** Za każdą lukę we wprowadzeniu, raz na dział i tylko gdy wszystkie są dobrze. */
export const INTRO_POINTS = 150

export const earn = (p: Profile, points: number): Profile => ({ ...p, xp: p.xp + points, points: p.points + points })

export const canBuy = (p: Profile, i: Item) => !p.owned.includes(i.id) && p.points >= i.price && levelOf(p.xp) >= i.level

/** Kupiona rzecz jest od razu założona. */
export const buy = (p: Profile, i: Item): Profile =>
  canBuy(p, i) ? { ...p, points: p.points - i.price, owned: [...p.owned, i.id], wear: { ...p.wear, [i.slot]: i.id } } : p

export function toggle(p: Profile, i: Item): Profile {
  if (!p.owned.includes(i.id)) return p
  const { [i.slot]: worn, ...rest } = p.wear
  return { ...p, wear: worn === i.id ? rest : { ...rest, [i.slot]: i.id } }
}
