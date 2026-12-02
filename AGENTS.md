# FixMate Client

Next.js 16 (App Router) client for FixMate, built with React 19 and Tailwind CSS v4. Plain JavaScript — no TypeScript.

## Commands

- `npm run dev` — start dev server on http://localhost:3000
- `npm run build` — production build
- `npm start` — serve production build
- `npm run lint` — ESLint (flat config, `eslint-config-next/core-web-vitals`)

There is no test setup in this repo.

## Structure

- `src/app/layout.js` — root layout; renders `<Navbar />`, skip link, metadata
- `src/app/page.js` — home page (`/`)
- `src/app/globals.css` — Tailwind import, brand palette, theme tokens, dark-mode variables
- `src/components/shared/` — `Navbar.jsx`, `UserMenu.jsx`, `Logo.jsx`, `roles.js`
- `public/` — static assets
- `next.config.mjs` — Turbopack config (Tailwind CSS loader rule)
- `jsconfig.json` — path alias `@/*` → `./src/*`

## Conventions

- App Router only: routes are folders under `src/app`, each with a `page.js`; use `layout.js` for shared shells.
- Server Components by default. Add `"use client"` only when a component needs state, effects, or browser APIs.
- Import via the `@/` alias (e.g. `import Foo from "@/app/components/Foo"`) rather than long relative paths.
- Tailwind CSS v4: utility classes in JSX; theme tokens defined with `@theme` in `globals.css`. No `tailwind.config.js`.
- Style new components to match the existing layout conventions (`min-h-full flex flex-col` on `body`).
- Use the brand tokens (`brand-*`, `accent-*`) from `globals.css` for new UI; reuse `Logo` wherever the brand mark appears.
- The navbar accepts an optional `user` prop (`{ name, email, image, role }`) and `onSignOut`; it renders logged-out UI by default until Better Auth is wired up.
