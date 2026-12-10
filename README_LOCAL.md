# Industry Connect — Local Setup (through STEP_06)

A mobile-first web directory (Arabic by default, with a full Arabic/English switch, including company data when English data exists) for an industrial exhibition: search, company profiles, WhatsApp contact, sharing with QR, and an installable PWA. Data comes from a static JSON file; there is no backend and no database.

## What you need
- **Node.js LTS, version 22.12 or newer** (https://nodejs.org). Check with `node -v`.

## First-time setup (PowerShell)
1. Extract the ZIP into a **fresh, empty folder** and open PowerShell there.
2. Run **`npm install`**. STEP_05 adds one package (`@fontsource/cairo`, the self-hosted Cairo font); the included `package-lock.json` already lists it. **Keep the `package-lock.json` that npm leaves.**
3. If PowerShell blocks `npm`, use `npm.cmd` for every command below.

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Dev server with the **real** data (`src/data/exhibitors.json`, empty until STEP_04) |
| `npm run dev:test` | Dev server with **fictional test data** (13 fake companies, English text for most). Development only |
| `npm run typecheck` | TypeScript check |
| `npm run build` | Type check, then production build into `dist/` |
| `npm run build:demo` | Type check, then the **demo build** (fictional companies + demo banner) into `dist-demo/`. See "Demo build" below |
| `npm run preview` | Serve the production build (use this to test the PWA) |
| `npm run preview:demo` | Serve the demo build from `dist-demo/` |
| `npm run check:dist` | After `build`: checks no fictional data, no demo banner, no `noindex`, no `404.html`, PWA files and manifest, Cairo font files and their precache. If `dist-demo/` exists it checks the demo build too (banner, `noindex`, name) |
| `npm run test:lib` | Unit tests for search, WhatsApp links (Arabic and English), language files, English data and fallback, sector icons, summary counts and the CSV rules |
| `npm run import -- "<path-to-csv>"` | Converts the organizer's CSV into `src/data/exhibitors.json` |

## Testing the features (fictional data)
1. `npm run dev:test`, open the address shown (usually http://localhost:5173). A yellow banner confirms test mode.
2. Search for words, try Arabic spelling variants (أ/ا, ة/ه, ى/ي), and use the sector items: in the green side panel on a computer, in the scrolling chip bar on a phone. Open a company, press Back: your search is kept.
3. On a profile check: WhatsApp button (opens WhatsApp with an editable message in the current language, using fake number +10000000000), website and phone links, the share button, and the QR code.
   - Company 11 has an unsafe website and company 12 an invalid WhatsApp number on purpose: their link/button must **not** appear. Company 13 has almost no data.
   - **English mode (STEP_05B):** press `English`. Side panel, chips, cards, profile and the browser tab title are in English; search for `juices`. The sectors are the ten sample sectors with their English names. **Test Company 6 and 13 have no English data**: they must still appear and open, with the name in Arabic (their sector badge is English). Test Company 4 and 7 have only some English: the missing parts show Arabic. Choose a sector, press `عربي`: the same sector stays selected.
4. Open `/exhibitors/fixture-01` directly and refresh (F5). Open `/anything` for the not-found page.
5. In browser developer tools (F12) mobile view at **360 px**, and at desktop width, in **both languages**: no horizontal scrolling. On a phone-size window open the menu button (top corner): the drawer opens, Tab stays inside it, Esc closes it.
6. The QR code contains the address of the site you are running on (localhost here). On the live site it will contain the live address.

## Demo build (to show the organizer)

The demo is a **separate build** with the fictional companies and a permanent banner. The real build (`npm run build`) never contains any of it, and `npm run check:dist` proves that.

What the demo has:
- the fictional test companies (the same ones as `npm run dev:test`);
- a banner on every page that cannot be closed: «نسخة تجريبية ببيانات وهمية» in Arabic, "Demo version with fictional data" in English;
- `<meta name="robots" content="noindex">`, so search engines are asked not to list it;
- the browser tab title and the installed-app (PWA) name end with «(تجريبي)» / "(Demo)".

### 1. Build and check it (PowerShell, inside the project folder)
```powershell
npm run build
npm run build:demo
npm run check:dist
```
`check:dist` should end with `All checks passed.` and show lines starting with `demo:`. The demo files are written to the folder `dist-demo` (it is replaced every time you build). Do not commit `dist-demo` to GitHub.

### 2. Look at it on your laptop
```powershell
npm run preview:demo
```
Open the address it prints (usually http://localhost:4173). Check: the banner on every page in both languages, 13 fictional companies, the tab title ending with (Demo) in English and (تجريبي) in Arabic. Press `Ctrl + C` in PowerShell to stop it.

### 3. Put it online as its OWN Cloudflare Pages project (direct upload)
**Never use the production project for this.** The demo must be a new project with its own address.
1. Run `npm run build:demo` again if you changed anything.
2. In the Cloudflare dashboard open **Workers & Pages**, then **Create application**, then the **Pages** tab, then **Upload assets** (direct upload). Do **not** choose "Connect to Git".
3. Project name: for example `industry-connect-demo` (this becomes `industry-connect-demo.pages.dev`). It must not be the name of the production project.
4. Upload the **contents** of the `dist-demo` folder (drag the folder `dist-demo` into the upload box), then press **Deploy**.
5. Open the address Cloudflare shows and check the banner. Send that address to the organizer.

To update the demo later: build it again, open the **demo** project, press **Create deployment**, and upload `dist-demo` again. Check the project name at the top of the page before you upload.

Notes:
- The demo has no `404.html` on purpose: Cloudflare then opens the app for any address, so links to company pages work.
- A phone that installed the demo as an app treats it as a different app from the real one (different address).
- To stop showing the demo, delete the demo project in Cloudflare. The production project is not affected.

## Language and app name (STEP_05)
- The **`عربي / English`** button in the header switches all interface text and the direction (right-to-left / left-to-right). The choice is remembered on the device; Arabic is the default.
- **Full English mode (STEP_05B):** when English is selected, company names, sectors, descriptions, products and services are shown in English wherever English data exists: side panel, sector chips, cards, profile, page titles and search results. `hall` and `booth` are shown as supplied. The English WhatsApp message is unchanged.
- **Fallback:** a missing English value shows the Arabic one, field by field. A company is never hidden in English. A company with no English data at all opens and works in Arabic. The one exception is the sector badge (STEP_06): it always shows the sector's English name when any company of that Arabic sector has one.
- **Sectors** come from the data (the `sector_en` column), not from a list in the code. Real sectors replace the fictional test ones as soon as the organizer's file is imported, with no code change.
- **Search** uses the text of the current language (Arabic spelling rules unchanged).
- **Sector filters** work on the Arabic sector underneath, and the address always holds the Arabic sector (`/?sector=...`), so switching language keeps the same selection and old links keep working.
- English text must come from the organizer or the exhibitors, or be a translation you reviewed. Do not machine-translate company data.
- Interface text lives in two files with identical keys: `src/lib/i18n/ar.ts` and `src/lib/i18n/en.ts`. The English WhatsApp message is in `en.ts`.
- The **app name is defined once** in `src/appInfo.ts` (page title, header, side panel, installed-app name). Change it there only.
- Side-panel items come from a list in `src/lib/navItems.ts`; sector icons are chosen by keyword in `src/lib/sectorIcons.ts` (add a keyword there for a new sector; unknown sectors get the factory icon).

## Real data: the CSV import
The organizer's CSV must stay **outside** this project folder (it is never committed or zipped).

1. Save the spreadsheet as **CSV UTF-8** (Excel: Save As > "CSV UTF-8 (Comma delimited)"). Comma, semicolon and tab separators are detected.
2. Run: `npm run import -- "C:\path\to\exhibitors.csv"`
3. Read the report: invalid rows are listed and left out; warnings mean a value (for example a bad WhatsApp number) was left out.

Columns (first row = these names): `id, name, sector, description, products, services, hall, booth, website, phone, whatsapp, logo, publish`

Optional English columns (STEP_05B), added after the columns above: `name_en, sector_en, description_en, products_en, services_en`

| Column | Rules |
|---|---|
| `id` | Required, unique, English letters/digits/`-`/`_`. It becomes the profile address, so never change it later |
| `name`, `sector` | Required |
| `products`, `services` | Separate items with `;` or `؛` |
| `hall`, `booth` | Write only the number/code (for example `2` and `A-15`); the app adds the labels ("القاعة" / "الجناح", or "Hall" / "Booth" in English) |
| `website`, `logo` | Full address starting with `http://` or `https://` |
| `whatsapp` | International format with `+` (or `00`) and country code, 8–15 digits. Spaces, dashes and brackets are removed. A number without `+`/`00` is rejected, never guessed |
| `publish` | `yes` / `no` (also `true`, `1`, `نعم`, `لا`). Empty = not published. Unpublished rows are never copied |
| `name_en`, `description_en` | Optional English text |
| `sector_en` | Optional English name of the sector. This is what the English side panel and chips show |
| `products_en`, `services_en` | Optional. Separate items with `;` or `؛`, exactly like `products` and `services` |

**About the English columns**
- Files **with or without** them both work. An empty English cell, or a missing English column, is not an error: that field simply shows the Arabic text in English mode. The import report says which English columns were found.
- Companies in the **same Arabic sector** should have the same `sector_en`. If they differ, the importer lists a warning for each company that differs and **uses the first** `sector_en` found in the file for the whole sector. A company with an empty `sector_en` is left alone in the file; in English mode its sector badge shows the English name of its sector, taken from the first company of the same Arabic sector that has one (the same name as the side panel and chips). Only if no company of that sector has an English name does it show Arabic.
- English text of an unpublished row is never copied.

**Fictional sample with English columns** (`scripts/sample-exhibitors-en.csv`: 4 published, 1 unpublished, 0 invalid, 1 warning: one company spells the English sector differently on purpose, and one has no English text at all):

```csv
id,name,sector,description,products,services,hall,booth,website,phone,whatsapp,logo,publish,name_en,sector_en,description_en,products_en,services_en
sample-en-01,شركة تجريبية ١,الصناعات الغذائية,بيانات وهمية للاختبار فقط.,عصائر طبيعية; معلبات,تعبئة حسب الطلب,1,A-01,https://example.com/test-1,+10000000000,+10000000000,,yes,Test Company 1,Food & Beverage,Fictional test data only.,Natural juices; Canned food,Custom filling
sample-en-04,شركة تجريبية ٤ (بدون بيانات إنجليزية),الطاقة والمياه,بيانات وهمية للاختبار فقط.,مضخات مياه,صيانة,7,G-02,,,+10000000000,,yes,,,,,
```
(Two rows shown here; the file in `scripts/` has five.) The older `scripts/sample-exhibitors.csv` has no English columns and still imports.

**Try it safely with the fictional sample** (writes to a test file, not to the real data):

```powershell
npm run import -- scripts/sample-exhibitors.csv --out test-output.json
npm run import -- scripts/sample-exhibitors-en.csv --out test-output-en.json
```
Expect for the first: 4 published, 1 unpublished, 0 invalid, 2 warnings. For the second: 4 published, 1 unpublished, 0 invalid, 1 warning, and "English columns found". Delete both `test-output*.json` files afterwards.
If you import the sample without `--out`, `src/data/exhibitors.json` is overwritten with fictional records: restore it to `[]` before deploying (the script warns about this).

## Testing the PWA (installable app)
Service workers need HTTPS or `localhost`, and they only exist in the production build:
1. `npm run build`, then `npm run preview` (usually http://localhost:4173), then `npm run check:dist` in another PowerShell window.
2. In Chrome: F12 > **Application** tab > *Manifest* (name, icons) and *Service Workers* (status "activated"). The install icon appears in the address bar.
3. **Android Chrome (USB):** enable USB debugging, connect the phone, open `chrome://inspect` on the computer, add port forwarding `4173` to `localhost:4173`, then open `http://localhost:4173` on the phone and use Chrome menu > Install app. Repeat on the live HTTPS address after deployment.
4. **iPhone/iPad (Safari):** open the site in Safari, tap **Share**, then **Add to Home Screen**.
5. Offline: after one visit, the directory opens without internet (it shows the last downloaded data).

The icons in `public/` (`pwa-192x192.png`, `pwa-512x512.png`, `apple-touch-icon.png`, `favicon.svg`) show the original emblem designed in STEP_05 (also in `src/components/brand/Emblem.tsx`). To use a different approved logo later, replace these files keeping the same names and sizes.

## Notes
- Do not commit or share `.env` files, `node_modules`, `dist`, or any real exhibitor CSV.
- Production data lives only in `src/data/exhibitors.json` (currently `[]`). Fictional records live in `src/data/fixtures/` and are only used by `npm run dev:test`.
- Nothing here deploys or pushes to GitHub.
