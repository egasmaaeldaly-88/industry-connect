/**
 * Texts of the DEMO build (npm run build:demo). Pure constants, so vite.config.ts and the
 * tests can import them. The production build never uses them: every use is behind
 * IS_DEMO (src/lib/runtimeMode.ts), which is false there, and check:dist verifies that.
 */
type DemoLang = 'ar' | 'en'

/** Added at the end of the app name (browser title, installed-app name). */
export const DEMO_SUFFIX: Record<DemoLang, string> = {
  ar: '(تجريبي)',
  en: '(Demo)',
}

/** The permanent banner shown on every page of the demo. */
export const DEMO_BANNER: Record<DemoLang, string> = {
  ar: 'نسخة تجريبية ببيانات وهمية',
  en: 'Demo version with fictional data',
}

export function withDemoSuffix(name: string, lang: DemoLang): string {
  return `${name} ${DEMO_SUFFIX[lang]}`
}
