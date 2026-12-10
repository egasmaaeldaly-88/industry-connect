// Usage: npm run build && npm run check:dist
//        (optional) npm run build:demo && npm run check:dist   -> also checks dist-demo/
// Checks the production build (dist/) for the acceptance rules of STEP_03 to STEP_06, and the
// demo build (dist-demo/) when it exists. The production build must never contain the fictional
// records, the demo banner or noindex.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const distDemo = path.join(root, 'dist-demo')

// The demo texts (kept in sync with src/demoInfo.ts; the test:lib tests compare them).
const BANNER_AR = 'نسخة تجريبية ببيانات وهمية'
const BANNER_EN = 'Demo version with fictional data'
const SUFFIX_AR = '(تجريبي)'
const SUFFIX_EN = '(Demo)'

const results = []
function check(name, ok, detail = '') {
  results.push({ name, ok, detail })
}

if (!fs.existsSync(dist)) {
  console.error('dist/ not found. Run `npm run build` first.')
  process.exit(1)
}

function listFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? listFiles(full) : [full]
  })
}

/** Reads every text file of a build folder once. */
function readBuild(dir) {
  const files = listFiles(dir)
  const rel = (f) => path.relative(dir, f).split(path.sep).join('/')
  const textFiles = files.filter((f) => /\.(js|css|html|json|webmanifest|map|txt)$/i.test(f))
  const texts = new Map(textFiles.map((f) => [f, fs.readFileSync(f, 'utf8')]))
  return { dir, files, rel, textFiles, texts }
}
const where = (build, predicate) =>
  build.textFiles.filter((f) => predicate(build.texts.get(f))).map(build.rel).join(', ')
const anyFile = (build, predicate) => build.textFiles.some((f) => predicate(build.texts.get(f)))

/** Checks shared by the production and the demo build (PWA, font, index.html). */
function commonChecks(build, prefix) {
  const { dir, files, rel, textFiles, texts } = build
  const c = (name, ok, detail) => check(prefix + name, ok, detail)

  // No 404.html (Cloudflare Pages then serves the app for unknown paths).
  c('no 404.html in dist', !files.some((f) => rel(f).toLowerCase() === '404.html'))

  // PWA files.
  const manifestPath = path.join(dir, 'manifest.webmanifest')
  c('manifest.webmanifest exists', fs.existsSync(manifestPath))
  c('service worker (sw.js) exists', fs.existsSync(path.join(dir, 'sw.js')))
  if (fs.existsSync(manifestPath)) {
    const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    c('manifest: name and short_name', Boolean(m.name && m.short_name))
    c('manifest: start_url and scope are "/"', m.start_url === '/' && m.scope === '/')
    c('manifest: display standalone', m.display === 'standalone')
    c('manifest: lang ar, dir rtl', m.lang === 'ar' && m.dir === 'rtl')
    c('manifest: theme and background colors', Boolean(m.theme_color && m.background_color))
    const sizes = (m.icons ?? []).map((i) => i.sizes)
    c('manifest: 192x192 and 512x512 icons', sizes.includes('192x192') && sizes.includes('512x512'))
    const missingIcons = (m.icons ?? []).filter((i) => !fs.existsSync(path.join(dir, i.src)))
    c('manifest: icon files exist', missingIcons.length === 0, missingIcons.map((i) => i.src).join(', '))
  }

  // Cairo font (STEP_05): self-hosted, built into the folder and precached for offline use.
  const fontFiles = files.filter((f) => /cairo-.*\.woff2$/i.test(f)).map(rel)
  c('Cairo font files (woff2) are in dist', fontFiles.some((f) => /arabic/.test(f)) && fontFiles.some((f) => /latin/.test(f)), fontFiles.join(', '))
  const swPath = path.join(dir, 'sw.js')
  const swText = fs.existsSync(swPath) ? fs.readFileSync(swPath, 'utf8') : ''
  const unprecached = fontFiles.filter((f) => !swText.includes(f))
  c('every Cairo woff2 file is in the PWA precache list', fontFiles.length > 0 && unprecached.length === 0, unprecached.join(', '))
  const cssText = files.filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(f, 'utf8')).join('\n')
  c('CSS declares the Cairo font', /font-family:\s*["']?Cairo/i.test(cssText))
  const htmlText = textFiles.filter((f) => f.endsWith('.html')).map((f) => texts.get(f)).join('')
  c('no external font or stylesheet requests', !/(fonts\.googleapis|fonts\.gstatic|cdn\.)/i.test(cssText + htmlText))

  const indexPath = path.join(dir, 'index.html')
  const indexHtml = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : ''
  c('index.html links the manifest', /rel="manifest"/.test(indexHtml))
  c('index.html: app name filled in (no placeholder left)', !indexHtml.includes('__APP_NAME__') && /<title>[^<]+<\/title>/.test(indexHtml))
  c('index.html: Arabic and RTL by default', /<html[^>]*lang="ar"[^>]*dir="rtl"/.test(indexHtml))
  c('favicon.svg exists', fs.existsSync(path.join(dir, 'favicon.svg')))
  c('index.html has apple-touch-icon', /rel="apple-touch-icon"/.test(indexHtml))
  c('apple-touch-icon.png exists', fs.existsSync(path.join(dir, 'apple-touch-icon.png')))
  return { indexHtml, manifestPath }
}

// ======================= production build (dist/) =======================
const prod = readBuild(dist)

// No fictional records: fixture ids and sample ids must not appear in any built file.
check('no fictional records (fixture-/sample- ids) in dist', !anyFile(prod, (t) => /\b(fixture|sample)-\d/i.test(t)), where(prod, (t) => /\b(fixture|sample)-\d/i.test(t)))

// STEP_05B: the fictional English text and sample sector names must not be in the build either.
const englishLeak = (t) => /Test Company \d|Food & Beverage|Furniture & Woodwork/.test(t)
check('no fictional English test data in dist', !anyFile(prod, englishLeak), where(prod, englishLeak))

const prodCommon = commonChecks(prod, '')

// STEP_06: the production build must carry nothing of the demo.
const demoText = (t) => t.includes(BANNER_AR) || t.includes(BANNER_EN) || t.includes(SUFFIX_EN) || t.includes(SUFFIX_AR)
check('no demo banner or "(Demo)" / "(تجريبي)" text in dist', !anyFile(prod, demoText), where(prod, demoText))
check('no noindex / robots meta in dist (index.html)', !/name="robots"|noindex/i.test(prodCommon.indexHtml))
check('no noindex in any built file', !anyFile(prod, (t) => /noindex/i.test(t)), where(prod, (t) => /noindex/i.test(t)))

// ======================= demo build (dist-demo/), only if it was built =======================
let demoChecked = false
if (fs.existsSync(distDemo)) {
  demoChecked = true
  const demo = readBuild(distDemo)
  const d = (name, ok, detail) => check(`demo: ${name}`, ok, detail)
  const demoCommon = commonChecks(demo, 'demo: ')

  d('fictional companies are included (the demo is not empty)', anyFile(demo, (t) => /\bfixture-0\d/.test(t)))
  d('banner text, Arabic, is in the app', anyFile(demo, (t) => t.includes(BANNER_AR)))
  d('banner text, English, is in the app', anyFile(demo, (t) => t.includes(BANNER_EN)))
  d('index.html has <meta name="robots" content="noindex">', /<meta\s+name="robots"\s+content="noindex"\s*\/?>/i.test(demoCommon.indexHtml))
  const title = (demoCommon.indexHtml.match(/<title>([^<]*)<\/title>/) ?? [])[1] ?? ''
  d('browser title ends with (تجريبي)', title.trim().endsWith(SUFFIX_AR), title)
  const appleTitle = (demoCommon.indexHtml.match(/apple-mobile-web-app-title"\s+content="([^"]*)"/) ?? [])[1] ?? ''
  d('apple-mobile-web-app-title ends with (تجريبي)', appleTitle.endsWith(SUFFIX_AR), appleTitle)
  if (fs.existsSync(demoCommon.manifestPath)) {
    const m = JSON.parse(fs.readFileSync(demoCommon.manifestPath, 'utf8'))
    d('manifest name and short_name end with (تجريبي)', m.name?.endsWith(SUFFIX_AR) && m.short_name?.endsWith(SUFFIX_AR), `${m.name} / ${m.short_name}`)
  }
  d('English title suffix (Demo) is in the app', anyFile(demo, (t) => t.includes(SUFFIX_EN)))
  d('Arabic title suffix (تجريبي) is in the app', anyFile(demo, (t) => t.includes(SUFFIX_AR)))
}

let failed = 0
for (const r of results) {
  if (!r.ok) failed += 1
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok || !r.detail ? '' : `  -> ${r.detail}`}`)
}
if (!demoChecked) {
  console.log('\nNote: dist-demo/ was not found, so the demo build was not checked. Run `npm run build:demo` first to check it too.')
}
console.log(failed === 0 ? '\nAll checks passed.' : `\n${failed} check(s) failed.`)
process.exit(failed === 0 ? 0 : 1)
