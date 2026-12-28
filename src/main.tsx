import '@fontsource-variable/nunito'
import 'katex/dist/katex.min.css'
import './style.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { applyLook } from './Profile'

// Prosi przeglądarkę, by nie usuwała postępu przy braku miejsca.
navigator.storage?.persist?.()

applyLook() // przed pierwszym rysowaniem, żeby ciemny tryb nie błyskał na jasno
// Rysujemy dopiero z gotową czcionką, żeby tekst nie mignął systemową. „ą” dociąga polskie znaki. Najwyżej sekunda czekania.
const font = document.fonts.load('1em "Nunito Variable"', 'aą').catch(() => {})
Promise.race([font, new Promise(done => setTimeout(done, 1000))])
  .then(() => createRoot(document.getElementById('root')!).render(<App />))
