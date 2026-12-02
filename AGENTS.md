# Rolldown REPL

Browser playground for Rolldown, deployed at https://repl.rolldown.rs/. A client-only Nuxt app (`ssr: false`) with a small Nitro server that proxies `@rolldown/browser` from a CDN.

## Commands

Use pnpm (the version is pinned in `packageManager`). CI runs Node 24.

- `pnpm install`
- `pnpm dev`
- `pnpm build`, then `node .output/server/index.mjs` to preview
- `pnpm lint` / `pnpm lint:fix`
- `pnpm typecheck`

Run lint, typecheck and build before finishing a change. There is no test suite, so also check the affected behavior in a browser.

## Layout

- `app/components/`: UI
- `app/composables/`: bundling (`bundler.ts`), in-browser npm install (`npm/`), version list, graphs
- `app/state/`: shared module-level state; `url.ts` syncs it with the URL hash and `localStorage`
- `app/monaco/`: everything that loads Monaco
- `server/api/proxy/`: serves `@rolldown/browser` files and rewrites their bare imports
- `server/api/runtime/`: serves `@napi-rs/wasm-runtime` with pinned `@emnapi/*` versions
- `server/utils/`: shared server helpers

## Conventions

- Nuxt runs with `compatibilityVersion: 5`.
- Auto-imports are off (`nuxt-explicit-imports` in `strict` mode). Import everything explicitly, components included. In `server/`, import from `h3`, `nitropack/runtime` and `#server/utils/*`.
- Static head tags belong in `app.head` in `nuxt.config.ts`.
- Styling uses UnoCSS utilities in `class`. Shortcuts and web fonts are in `uno.config.ts`.

## Monaco

- Monaco must stay out of the initial page load. Get it with `loadMonaco()` from `~/monaco`; outside `app/monaco/`, only `import type` from `monaco-editor`.
- Source files in `app/state/` are plain data. `app/monaco/models.ts` keeps the editor models in sync with them.
- `app/monaco/types.ts` registers package types: `rolldown` for the selected version, and the installed `package.json` dependencies (falling back to `@types/*`).

## Runtime constraints

- The WASM build needs cross-origin isolation. The COOP/COEP headers are set in both `nuxt.config.ts` and `void.config.ts`; keep them in step.
- Rolldown is loaded through `/api/proxy` by default. Set `VITE_USE_LOCAL_ROLLDOWN=1` to use the installed `@rolldown/browser`.

## Deployment

Pushes to `main` deploy to Void (`.github/workflows/deploy.yml`), built with the `cloudflare-module` Nitro preset.
