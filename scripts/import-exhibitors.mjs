// Usage:  npm run import -- <path-to-csv> [--out <output.json>]
// Writes only published, valid records to src/data/exhibitors.json (or --out).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Papa from 'papaparse'
import { checkHeaders, COLUMNS, pickDelimiter, processRows, REQUIRED_COLUMNS } from './lib/import-core.mjs'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function fail(message) {
  console.error(`\nERROR: ${message}\n`)
  process.exit(1)
}

// ---- arguments ----
const args = process.argv.slice(2)
let csvArg = null
let outArg = null
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === '--out') {
    outArg = args[i + 1] ?? null
    i += 1
  } else if (!csvArg) {
    csvArg = args[i]
  }
}

if (!csvArg) {
  fail(
    'Missing CSV path.\n  Usage:  npm run import -- "C:\\path\\to\\exhibitors.csv"\n' +
      '  Optional: --out some-file.json  (write somewhere else, e.g. for a test run)',
  )
}

const csvPath = path.resolve(csvArg)
const outPath = path.resolve(outArg ?? path.join(projectRoot, 'src', 'data', 'exhibitors.json'))

if (!fs.existsSync(csvPath) || !fs.statSync(csvPath).isFile()) {
  fail(`CSV file not found: ${csvPath}`)
}

// The real source CSV must stay outside the repository and the ZIPs.
const relativeToProject = path.relative(projectRoot, csvPath)
const insideProject = !relativeToProject.startsWith('..') && !path.isAbsolute(relativeToProject)
if (insideProject && !relativeToProject.startsWith(`scripts${path.sep}`)) {
  console.warn(
    'WARNING: this CSV is inside the project folder. Keep the real exhibitor CSV outside the project so it is never committed or zipped.\n',
  )
}

// ---- read as UTF-8 ----
let text
try {
  text = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(csvPath))
} catch {
  fail('The file is not valid UTF-8. In Excel use "Save As" > "CSV UTF-8 (Comma delimited)".')
}
if (text.charCodeAt(0) === 0xfeff) text = text.slice(1)

// ---- parse ----
const delimiter = pickDelimiter(text)
const parsed = Papa.parse(text, {
  header: true,
  delimiter,
  skipEmptyLines: 'greedy',
  transformHeader: (header) => header.trim().toLowerCase(),
})

const fatal = parsed.errors.find((e) => e.type === 'Quotes')
if (fatal) fail(`The CSV has a quoting problem near data row ${(fatal.row ?? 0) + 2}: ${fatal.message}`)

const headerCheck = checkHeaders(parsed.meta.fields ?? [])
if (headerCheck.missingRequired.length > 0) {
  fail(
    `Missing required column(s): ${headerCheck.missingRequired.join(', ')}.\n  Required: ${REQUIRED_COLUMNS.join(', ')}\n  All columns: ${COLUMNS.join(', ')}`,
  )
}

// Rows with too many/few cells would shift data into the wrong columns: leave them out.
const badRows = new Map()
for (const e of parsed.errors) {
  if (e.type === 'FieldMismatch' && typeof e.row === 'number') {
    badRows.set(e.row, `wrong number of columns (${e.message}); row left out`)
  }
}

const result = processRows(parsed.data, { badRows })

// ---- write ----
fs.mkdirSync(path.dirname(outPath), { recursive: true })
fs.writeFileSync(outPath, `${JSON.stringify(result.exhibitors, null, 2)}\n`, 'utf8')

// ---- report ----
const { stats } = result
console.log('\nIndustry Connect: exhibitor import')
console.log(`  Source:      ${csvPath}`)
console.log(`  Written to:  ${outPath}`)
console.log(`  Rows read:   ${stats.totalRows}`)
console.log(`  Published:   ${stats.published}`)
console.log(`  Unpublished: ${stats.unpublished} (left out, not copied)`)
console.log(`  Invalid:     ${stats.invalid} (left out, see below)`)
if (headerCheck.missingOptional.length > 0) {
  console.log(`  Note: optional column(s) not in the CSV: ${headerCheck.missingOptional.join(', ')}`)
}
if (headerCheck.englishPresent.length > 0) {
  console.log(`  English columns found: ${headerCheck.englishPresent.join(', ')}`)
} else {
  console.log('  Note: no English columns in the CSV; English mode will show the Arabic text.')
}
if (headerCheck.unknown.length > 0) {
  console.log(`  Note: unknown column(s) ignored: ${headerCheck.unknown.join(', ')}`)
}

if (result.errors.length > 0) {
  console.log('\nINVALID ROWS (not published):')
  for (const e of result.errors) console.log(`  row ${e.row}${e.id ? ` [${e.id}]` : ''}: ${e.message}`)
}
if (result.warnings.length > 0) {
  console.log('\nWARNINGS (record published, the value was left out or replaced):')
  for (const w of result.warnings) console.log(`  row ${w.row} [${w.id}]: ${w.message}`)
}

if (result.exhibitors.some((e) => /^(sample|fixture)-/i.test(e.id))) {
  console.log(
    '\n*** These look like FICTIONAL sample records (ids starting with "sample-" or "fixture-"). ***\n' +
      '*** Do NOT deploy them. Restore src/data/exhibitors.json to [] or import the real CSV. ***',
  )
}
console.log('')
