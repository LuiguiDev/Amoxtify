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

- `src/data/goodreads.csv` – Goodreads export (replace it to update the mock); `src/data/mockProgress.ts` (keyed by Goodreads Book Id) – `MOCK_HISTORY`: dated reading history curated with the user (Quijote: prologue read in 2020, end page pending; first part up to p. 500 in 2024; resumed in 2026, page pending); `MOCK_PROGRESS`: undated current page of the other books in progress, dated at their Goodreads "Date Added".
- `src/lib/` – pure logic: CSV parsing (`goodreads.ts`), overrides, progress history and new books (`library.ts`), author name matching (`authors.ts`), Open Library book and author search (`openLibrary.ts`), stats per year or all time, pages read per period and author rankings (`stats.ts`), cover/author photo URLs and custom cover resizing (`covers.ts`), PNG export.
- `src/hooks/useLibrary.ts` – app state; user changes are stored as overrides in `localStorage` (`lecturas:overrides:v1`); books added from the app live in `lecturas:added:v1` and are merged after the CSV books; custom covers (JPEG data URLs keyed by book id) live in `lecturas:covers:v1` and are written synchronously so a full storage throws to the caller; progress history (`{ date, page }` entries per book id) lives in `lecturas:history:v1` and replaces that book's mock history/undated progress once edited ("Actualizar" upserts today's entry; legacy `currentPage` overrides are read as undated progress). `src/hooks/useAuthorPhoto.ts` – author photo lookup, cached in memory per session.
- `src/screens/` – "Lecturas" (tabs "Leyendo" = books in progress, LIFO: newest "Date Added" first, ties by Goodreads shelf position descending, then the later-added book; "Leídos" = finished books grouped by year, newest first, each with an edit button) and "Estadísticas" (period chips "Siempre"/years; tabs "Resumen" = Instagram story 1080×1920 with a share button, "Autores" = "Más leído"/"Mejor calificado" rankings).
- `src/components/ProgressModal.tsx` – progress stepper (+ advances 2 pages, − goes back 1, by user preference) plus a "Historial" view (`HistoryEditor.tsx`) to add/remove dated entries ("Llegué a la página X el día D"). "Terminado" opens `RatingModal.tsx` (cover | "¡Terminado!" + title, star row, "Omitir" / "Calificar", which stays disabled until the stars are touched); the undo toast shows after it closes and undoing also drops the rating. `EditReadModal.tsx` ("Editar lectura": rating, optional finish month + year, "Eliminar" / "Guardar"); `EditEditionModal.tsx` ("Editar edición") opens from the circular white button to the left of "Actualizar progreso" and reuses `BookDetailsForm.tsx` (the details step of the add-book modal) to edit title, author, page count, current page and cover; `StarRating.tsx` – half-star slider (tap/drag, arrows, Home/End).
- `src/App.tsx` – bottom nav (three equal items: Lecturas | Agregar, which adds a reading from any tab | Estadísticas), the add-book modal and the undo toast.
- Design reference: `propuesta_de_diseño/` (local only, git-ignored; PNG mockups "Lecturas · Leídos" and "Editar lectura (modal)"). The original `Propuesta de diseño.html` (Instagram story, reading list, progress modal) was removed from the repo; it is still in git history (`git show "89d3a40:Propuesta de diseño.html"`).

## Conventions

- Styles live in `src/index.css`, using the design tokens (`--accent`, `--accent-2`, `.glass`, `.gt` grain text, `.bg`).
- Books without a Goodreads "Date Read" use "Date Added" as the finish date for yearly stats.
- Overrides also hold `rating` (0.5–5 in half stars; `null` clears a CSV rating), `removed` (hides the book everywhere; "Eliminar" offers undo) and edited edition fields (`title`, `author`, `isbn`, `isbn13`, `coverId`, `pages`). An edited finish date is stored as `YYYY-MM` or `YYYY` (month optional); partial dates sort after the full dates of their month/year and count at the end of that period in stats.
- "Editar lectura" deliberately has no page-count field: the page count is edited in "Editar edición" instead.
- Pages in stats are pages read in the period, not pages of finished books: per book, the page reached by Dec 31 of the year minus the page reached by Dec 31 of the previous year (clamped at 0; "Siempre" = last page). Finished books add a final entry with all their pages at the finish date, so CSV books without history still count whole in their finish year. Years with pages read but no finished book appear as chips; the story still counts only finished books in "libros".
- The story export rasterizes the SVG noise textures to PNG before calling html-to-image (SVG noise breaks the export).
- Install dependencies with `npm install --before=<7 days ago> --save-exact`.
- Book search uses the Open Library Search API (no key, `lang=es` to prefer Spanish editions). Covers come from `covers.openlibrary.org` by `coverId` or ISBN because they send CORS headers (needed by the story export); Google Books needs an API key (keyless requests get 429, the shared quota is exhausted) and its covers have no CORS; the user decided not to integrate it for now.
- Author photos: Open Library author search, keeping the most prolific result whose name matches (`isSameAuthor`: one name's words contain the other's, so co-authors are skipped; Open Library often names Russian authors in Cyrillic); `covers.openlibrary.org/a/olid/<key>-M.jpg?default=false` returns 404 when there is no photo and the avatar falls back to initials.
- Authors are unified with `unifyAuthors` (`src/lib/authors.ts`): names match ignoring accents, particles and initials, with Cyrillic transliterated Spanish-style and a phonetic key (no vowels, y/j→i, kh→h…) so "Fiódor Dostoyevski", "Fyodor Dostoevsky" and "Фёдор Достоевский" count as one; each group shows its first Latin-script name (CSV books come first). Known false positive: "Mario"/"María" with the same surname. The add form suggests library authors and saves the matched spelling.
- Custom covers: `CoverPicker` ("Subir/Cambiar/Quitar portada") in the add form, the edit-edition modal and the edit-read modal (NOT in the progress modal, by user decision); images are center-cropped to 2:3 and scaled to at most 400×600 JPEG. A custom cover replaces the Open Library one everywhere, including the story's cover row.
- "Mejor calificado" only ranks authors with 2 or more books read (`MIN_BOOKS_FOR_RATING`).
- Write files atomically (temp file + rename) while the dev server runs: Vite can cache a file it read while it was truncated and serve an empty module; `touch` the file to fix it.
- Vite refuses to start a second dev server for the project; if `npm run dev` reports another process, reuse the running one at http://localhost:5173.
