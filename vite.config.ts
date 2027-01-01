import { execSync } from 'node:child_process'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { parse } from 'yaml'

const commit = execSync('git rev-parse --short HEAD').toString().trim()

/** Spis działu na start aplikacji: tyle, ile trzeba do medali i powtórek. Reszta przychodzi z przedmiotem. */
const outline = ({ examples, results: _, tasks, generators, puzzles, phrases, ...topic }: any) => ({
  ...topic,
  ...(examples && { intro: examples.length }),
  ...(tasks && { tasks: tasks.map(({ id, level }: any) => ({ id, level })) }),
  ...(puzzles && { puzzles: puzzles.map(({ id, level }: any) => ({ id, level })) }),
  ...(phrases && { phrases: phrases.map(({ id, level }: any) => ({ id, level })) }),
  ...(generators && { generators: generators.map(({ id }: any) => ({ id, params: {} })) }),
})

export default defineConfig({
  build: {
    rolldownOptions: {
      // Jeden plik na przedmiot zamiast jednego na dział.
      output: { codeSplitting: { groups: [{ test: /content\/\w+\/[^/]+\.yml$/, name: id => id.match(/content\/(\w+)\//)![1] }] } },
    },
  },
  define: { __VERSION__: JSON.stringify(`${commit}, ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`) },
  optimizeDeps: { exclude: ['cognitive-biases'] }, // ma treść w YAML, którą czyta wtyczka niżej
  plugins: [
    {
      name: 'yml',
      transform: (code, id) => {
        const [file, query] = id.split('?')
        if (!file.endsWith('.yml')) return
        const data = parse(code)
        return { code: `export default ${JSON.stringify(query === 'outline' && !Array.isArray(data) ? outline(data) : data)}`, map: null }
      },
    },
    react(),
    VitePWA({
      registerType: 'prompt', // nowa wersja nie może przeładować strony w trakcie lekcji
      workbox: {
        maximumFileSizeToCacheInBytes: 10_000_000, // cała treść musi działać offline
        globPatterns: ['**/*.{js,css,html,woff2,png,svg,ico}'],
        globIgnores: ['**/*{cyrillic,vietnamese}*', '404.html'],
      },
      manifest: {
        id: '/',
        name: 'koko.edu.pl',
        short_name: 'Koko',
        description: 'Nauka przedmiotów ścisłych przez rozwiązywanie zadań',
        lang: 'pl',
        // Na Androidzie chowa pasek stanu i trzy przyciski. iPhone tego nie zna i użyje „standalone”.
        display: 'fullscreen',
        theme_color: '#5b4bc4',
        background_color: '#fdf9f0',
        // Tło sięga krawędzi, a twarz i grzebień Koko mieszczą się w bezpiecznym kole, więc ta sama ikona służy też jako maskable.
        icons: [192, 512].map(n => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any maskable' as const })),
      },
    }),
  ],
})
