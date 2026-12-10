# HANDOFF — STEP_06 Demo Build and Sector Badge Fix

## Please read first (3 things for the owner / Project Manager)

1. **`.gitignore` needs two lines (I may not edit it in this step).** I checked it with git itself:
   - `scripts/sample-exhibitors-en.csv` (added in STEP_05B) **is ignored by git** because of the `*.csv` rule, so it would not reach GitHub. That is my miss from STEP_05B; the README and tests refer to that file.
   - `dist-demo/` is **not** ignored, so the demo files could be committed by accident.
   Add these to `.gitignore` (the first under the other build folders, the second right after the existing `!scripts/sample-exhibitors.csv` line):
   ```
   dist-demo/
   !scripts/sample-exhibitors-en.csv
   ```
   If you want me to make this change, `.gitignore` must be added to the allowed files of a step.
2. **Contract file:** the `TECHNICAL_CONTRACT_1.md` attached to this step still has the original `Exhibitor` type, without the English fields (the same as the one attached to STEP_05B). As STEP_06 says the names are confirmed, I only removed the "assumption" comment. The type itself is unchanged (I compared it with the STEP_05B file: only the comment lines differ). Please make sure the real contract lists the English fields.
3. **Starting point:** the ZIP I received is `IndustryConnect_STEP_05B_COMPLETE.zip`, which I treated as `CURRENT_PROJECT.zip` (accepted STEP_05B). I confirmed it is identical to what I delivered.

## Summary
- **Sector badge (req. 1):** in English mode every card and profile shows the sector's English name, taken from the first company of that Arabic sector that has one (same as side panel and chips). This includes companies with no English data (fixture-06 shows "Building Materials", fixture-13 "Energy & Water"). Done in display code only; the importer and the CSV rules are untouched.
- **Cleanup (req. 2):** the assumption comment is gone from `src/types/exhibitor.ts`.
- **Demo build (req. 3):** `npm run build:demo` writes `dist-demo/` (Vite `--mode demo`) with the fictional fixtures. `npm run build` is unchanged and its output contains none of it (checked, see tests).
- **Banner (req. 4):** a banner on every page, in both languages: «نسخة تجريبية ببيانات وهمية» / "Demo version with fictional data". It reuses the existing gold notice style (`.test-banner`) and has no close button. It follows the language switch live.
- **Name and noindex (req. 5):** `<meta name="robots" content="noindex">` is in the demo's `index.html`. The browser tab title ends with «(تجريبي)» in Arabic and "(Demo)" in English (all pages, including the not-found page). The PWA manifest `name`/`short_name` and the Apple home-screen title are "Industry Connect (تجريبي)".
- **Checks (req. 6):** `npm run check:dist` checks `dist/` as before, plus three new "the production build carries nothing of the demo" checks (no banner or suffix text, no `noindex`/robots). If `dist-demo/` exists it also runs all the common checks on it, plus demo checks (fictional companies present, banner in both languages, `noindex`, title/Apple title/manifest end with (تجريبي), the (Demo) and (تجريبي) texts present).
- **README (req. 7):** new "Demo build" section: simple PowerShell steps to build, check and preview, and the Cloudflare **direct upload** steps for a separate project (never the production one). I did not deploy anything.

## Decisions I made (please confirm or correct)
- **The sector's name wins.** The badge (and its icon, and English-mode search) use the sector's English name even if a company has its own different `sectorEn`, so the badge always equals the chip. The importer already makes them equal for real data.
- **English search now finds by the sector's English name** for companies without English data (e.g. `energy` finds fixture-13). One STEP_05B unit test expected 1 result for "food beverage" and now expects 2 for that reason; I updated it and added a note in the test.
- **The map is computed once** in `ExhibitorsProvider` (`sectorEnglish` in the context) and used by cards, profile and search, so the cards do not each recompute it.
- **Banner position:** directly under the header like the existing test notice; it scrolls with the page, it is not "sticky". "Permanent" is implemented as: on every page, in both languages, cannot be dismissed. If you want it fixed on screen while scrolling, say so (it needs a small CSS change and a check against the drawer).
- **App name:** the demo suffix is added to the **browser title, the manifest and the Apple home-screen title**. The wordmark "Industry Connect" in the header and side panel is unchanged (the banner already marks the demo, and a longer wordmark could crowd the 360 px header). The manifest name uses the Arabic suffix because the manifest is Arabic-first; the tab title follows the current language. The static title in `index.html` (shown before the app loads) uses the Arabic suffix.
- **`NotFoundPage` now sets the tab title to the app name.** In production that is the same text the tab already had, so nothing changes; in the demo it lets the 404 page also carry the suffix.
- **In the demo the dev-only "Test mode" notice is not shown** (the demo has its own banner). `npm run dev:test` is unchanged (it still shows the Test mode notice).
- **Demo-check is conditional:** `check:dist` prints a note and skips the demo checks if `dist-demo/` was not built, so `build` then `check:dist` still passes on its own.
- **New script `preview:demo`** (not in the step text) so the README can say "serve the demo" in one command. No dependency was added.
- **Only the `noindex` meta tag**, as asked. No `_headers` or `robots.txt` was added. `noindex` asks search engines not to list the demo; it does not hide it from anyone who has the link.

## Files
**New:** `src/demoInfo.ts` (demo texts, pure constants), `src/lib/runtimeMode.ts` (`IS_DEMO`), `src/components/layout/DemoBanner.tsx`.
**Modified:** `src/types/exhibitor.ts` (comment only), `src/lib/{localize,search,ExhibitorsContext,loadExhibitors,useDocumentTitle}.ts(x)`, `src/components/exhibitor/ExhibitorCard.tsx`, `src/components/layout/AppShell.tsx`, `src/pages/{ProfilePage,NotFoundPage}.tsx`, `vite.config.ts`, `package.json` (two scripts: `build:demo`, `preview:demo`), `package-lock.json` unchanged, `scripts/check-dist.mjs`, `scripts/test-lib.mjs`, `README_LOCAL.md`, `HANDOFF.md`.
Not changed: styles, i18n files (the banner text lives in `demoInfo.ts` so it is not in the production bundle), `src/data/exhibitors.json` (still `[]`), the `Exhibitor` type, the import rules, `.gitignore`.

## Tests
**Run here, all passed** (also on a fresh extraction of the delivered ZIP after `npm ci`):
- `npm run typecheck`, `npm run build`, `npm run build:demo`, `npm run check:dist` (production and demo checks), `npm run test:lib`: 57 of 57 (49 from before, plus new ones for the sector map, the badge for companies without English, the sector name winning, Arabic mode unchanged, every fixture badge English, English search by sector, the demo texts, check-dist/package.json in sync).
- **The new checks can fail:** I put the demo build in place of `dist/` and `check:dist` correctly reported 5 failures (fixture ids, English test data, banner/suffix text, robots meta, `noindex`), then I restored it.
- **Production size:** `dist/` has the same 20 precached files as STEP_05B, +0.3 KiB of JavaScript. A text search of `dist/` finds none of the demo texts, the fixtures or `noindex`.
- **Real browser (headless Chrome 158), 35 checks, all passed**, serving the built folders with `vite preview`:
  - Demo, English: 13 fictional companies; one banner with the exact English text and no buttons or links in it; gold theme; title ends (Demo); `noindex` present; all 13 card badges English; only the 2 no-English companies have Arabic names; fixture-06 and fixture-13 profiles show "Building Materials" and "Energy & Water"; banner and title on profile, 404 and after in-app navigation; no console errors.
  - Demo, Arabic: exact Arabic banner; title ends (تجريبي); badges Arabic (unchanged); no English company text; switching to English changes the banner and title suffix without reloading.
  - Production, both languages: no banner, no `noindex`, no suffix, no companies (real data is empty), no console errors.
  - No horizontal scrolling with the banner at 360 px and 1280 px, in both languages, on the directory, two company pages and the not-found page.
  - I also looked at screenshots (360 px English directory, 360 px Arabic profile).
- `npm run dev:test` spot check: still shows its own Test mode notice, no demo banner, no `noindex`, English badges.

**NOT run (nothing below is verified by me):**
- Any Cloudflare step: creating the demo project, uploading, the live address. I followed Cloudflare's dashboard steps from memory of the product; the screen names may differ slightly, so check them when you do it.
- The service worker and installing the demo as an app: my browser checks ran with service workers blocked; only the build output and the precache list were checked. `npm run preview:demo` plus the install test in the README is yours to do.
- Real phones, Safari/iPhone, Firefox, Samsung Internet; widths other than 360 and 1280 px; a screen reader.
- Whether Google or other search engines respect `noindex` in practice.
- Excel-specific CSV behaviour (unchanged from STEP_05B).

## Known risks
- The demo is public to anyone who has the address. It only contains fictional data, but the address should not be shared widely.
- A phone that opened the demo may keep it cached until the service worker updates (same behaviour as the real app).
- If the real organizer data ever uses a sector spelling that is not recognised as the same sector (beyond the ة/ه, أ/ا, ى/ي rules), the sector would show as two entries, as before.

## Owner actions
1. Add the two lines to `.gitignore` (see the top).
2. Extract into a fresh folder and run, in PowerShell: `npm install`, then `npm run typecheck`, `npm run build`, `npm run build:demo`, `npm run check:dist` (expect `All checks passed.` with `demo:` lines), `npm run test:lib` (expect 57 passed).
3. `npm run dev:test` and `npm run preview:demo`: in English check every card badge is English (including Test Company 6 and 13), the banner and the tab title in both languages.
4. Only if you are happy: create the **separate** Cloudflare Pages demo project by direct upload, following the README, and check the project name before uploading.
5. Not deployed and not pushed to GitHub.
