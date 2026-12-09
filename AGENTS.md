# Lecturas

Mobile-first reading tracker (Vite 8 + React 19 + TypeScript 7). No backend: data is mocked from a Goodreads CSV export.

## Commands

- `npm run dev` – dev server (http://localhost:5173)
- `npm run typecheck` – `tsc -b`
- `npm run lint` – oxlint
- `npm test` – Vitest unit tests (`src/**/*.test.ts`)
- `npm run build` – typecheck + production build

Run lint, typecheck, tests and build before finishing a change.

## Structure

- `src/data/goodreads.csv` – Goodreads export (replace it to update the mock); `src/data/mockProgress.ts` – mocked current page for books in progress (keyed by Goodreads Book Id).
- `src/lib/` – pure logic: CSV parsing (`goodreads.ts`), overrides/progress (`library.ts`), yearly stats (`stats.ts`), cover colors, PNG export.
- `src/hooks/useLibrary.ts` – app state; user changes are stored as overrides in `localStorage` (`lecturas:overrides:v1`).
- `src/screens/` – "Registro de lecturas" and "Mi año en libros" (Instagram story, 1080×1920).
- Design reference: `Propuesta de diseño.html` (bundled; screens: Instagram story, reading list, progress modal).

## Conventions

- Styles live in `src/index.css`, using the design tokens (`--accent`, `--accent-2`, `.glass`, `.gt` grain text, `.bg`).
- Books without a Goodreads "Date Read" use "Date Added" as the finish date for yearly stats.
- The story export rasterizes the SVG noise textures to PNG before calling html-to-image (SVG noise breaks the export).
- Install dependencies with `npm install --before=<7 days ago> --save-exact`.
