/**
 * Most dla azure.koko.edu.pl. Tamta strona ma osobną pamięć, więc otwiera azure-most.html w ukrytej ramce
 * i wysyła odpowiedzi, a punkty, poziom, seria, skrzynki i powtórki liczą się i zapisują tutaj, według zasad Koko.
 */
import { handle } from './azure'
import { refresh } from './progress'

const HOME = 'https://azure.koko.edu.pl'
const allowed = (origin: string) =>
  origin === HOME || (location.hostname === 'localhost' && new URL(origin).hostname === 'localhost')

addEventListener('message', e => {
  if (e.source !== parent || !allowed(e.origin) || typeof e.data?.id !== 'string') return
  refresh() // Koko mogła w tym czasie zapisać coś w innej karcie
  // Na błędną wiadomość też odpowiadamy, żeby Azure nie wysyłało jej w kółko.
  parent.postMessage({ id: e.data.id, ...(handle(e.data) ?? { error: true }) }, e.origin)
})
// Bez danych, więc może trafić do każdego: mówi tylko, że most już słucha.
if (parent !== window) parent.postMessage({ koko: 'ready' }, '*')
