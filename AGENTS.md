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
- `src/lib/` – pure logic: CSV parsing (`goodreads.ts`), overrides/progress and new books (`library.ts`), Open Library book and author search (`openLibrary.ts`), stats per year or all time and author rankings (`stats.ts`), cover/author photo URLs, PNG export.
- `src/hooks/useLibrary.ts` – app state; user changes are stored as overrides in `localStorage` (`lecturas:overrides:v1`); books added from the app live in `lecturas:added:v1` and are merged after the CSV books. `src/hooks/useAuthorPhoto.ts` – author photo lookup, cached in memory per session.
- `src/screens/` – "Registro de lecturas" and "Estadísticas" (period chips "Siempre"/years; tabs "Resumen" = Instagram story 1080×1920 with a share button, "Autores" = "Más leído"/"Mejor calificado" rankings).
- `src/App.tsx` – bottom nav (Lecturas | central "+" that adds a reading from any tab | Estadísticas), the add-book modal and the undo toast.
- Design reference: `Propuesta de diseño.html` (bundled; screens: Instagram story, reading list, progress modal) and `propuesta de diseño/` (PNG mockups of "Estadísticas" and the new bottom nav).

## Conventions

- Styles live in `src/index.css`, using the design tokens (`--accent`, `--accent-2`, `.glass`, `.gt` grain text, `.bg`).
- Books without a Goodreads "Date Read" use "Date Added" as the finish date for yearly stats.
- The story export rasterizes the SVG noise textures to PNG before calling html-to-image (SVG noise breaks the export).
- Install dependencies with `npm install --before=<7 days ago> --save-exact`.
- Book search uses the Open Library Search API (no key, `lang=es` to prefer Spanish editions). Covers come from `covers.openlibrary.org` by `coverId` or ISBN because they send CORS headers (needed by the story export); Google Books needs an API key and its covers have no CORS.
- Author photos: Open Library author search, keeping the most prolific result whose name matches (one name's words contain the other's, ignoring accents) so co-authors are skipped; `covers.openlibrary.org/a/olid/<key>-M.jpg?default=false` returns 404 when there is no photo and the avatar falls back to initials.
- "Mejor calificado" only ranks authors with 2 or more books read (`MIN_BOOKS_FOR_RATING`).
- Write files atomically (temp file + rename) while the dev server runs: Vite can cache a file it read while it was truncated and serve an empty module; `touch` the file to fix it.
- Vite refuses to start a second dev server for the project; if `npm run dev` reports another process, reuse the running one at http://localhost:5173.
