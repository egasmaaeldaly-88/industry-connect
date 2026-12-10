/**
 * True only in the demo build (vite --mode demo, used by npm run build:demo) and in
 * `vite --mode demo` on the dev server. In a normal production build this is the constant
 * false, so the demo banner and texts are removed from the built files.
 */
export const IS_DEMO: boolean = import.meta.env.MODE === 'demo'
