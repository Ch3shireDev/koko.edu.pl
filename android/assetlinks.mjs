// Zapisuje dist/.well-known/assetlinks.json, dzięki któremu aplikacja na Androida otwiera stronę bez paska adresu.
// Odciski SHA-256 kluczy (po przecinku) są w zmiennej repozytorium ANDROID_CERT_SHA256, zob. android/README.md.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const prints = (process.env.ANDROID_CERT_SHA256 ?? '').split(',').map(s => s.trim().toUpperCase()).filter(Boolean)
if (!prints.length) console.log('assetlinks: brak ANDROID_CERT_SHA256, pomijam')
else {
  if (!prints.every(p => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(p))) throw new Error('ANDROID_CERT_SHA256: zły odcisk, ma być AA:BB:... (32 bajty)')
  const { packageId } = JSON.parse(readFileSync(new URL('twa-manifest.json', import.meta.url)))
  mkdirSync('dist/.well-known', { recursive: true })
  writeFileSync('dist/.well-known/assetlinks.json', JSON.stringify([{
    relation: ['delegate_permission/common.handle_all_urls'],
    target: { namespace: 'android_app', package_name: packageId, sha256_cert_fingerprints: prints },
  }]))
}
