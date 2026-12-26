import type { Book, ProgressLog } from './types'

export const QUIJOTE = 'quijote'
export const ILIADA = 'iliada'
export const WALDEN = 'walden'
export const EMMA = 'emma'

const book = (id: string, title: string, author: string, details: Partial<Book>): Book => ({
  id,
  title,
  shortTitle: title,
  author,
  isbn: null,
  isbn13: null,
  coverId: null,
  rating: null,
  pages: null,
  dateRead: null,
  dateAdded: null,
  shelf: 'read',
  shelfPosition: null,
  ...details,
})

export const TEST_BOOKS: Book[] = [
  book(EMMA, 'Emma', 'Jane Austen', { isbn13: '9780141439587', pages: 250, dateAdded: '2026-09-06', shelf: 'currently-reading', shelfPosition: 4 }),
  book('tuerca', 'Otra vuelta de tuerca', 'Henry James', { rating: 4, pages: 160, dateAdded: '2026-08-05' }),
  book(QUIJOTE, 'Don Quijote de la Mancha', 'Miguel de Cervantes', { pages: 1037, dateAdded: '2024-09-19', shelf: 'currently-reading', shelfPosition: 1 }),
  book(WALDEN, 'Walden', 'Henry David Thoreau', { pages: 300, dateAdded: '2025-12-12', shelf: 'currently-reading', shelfPosition: 3 }),
  book('invisible', 'El hombre invisible', 'H. G. Wells', { rating: 4, pages: 200, dateRead: '2025-11-21', dateAdded: '2025-12-23' }),
  book('maquina', 'La máquina del tiempo', 'H. G. Wells', { rating: 5, pages: 130, dateRead: '2025-12-28', dateAdded: '2025-12-12' }),
  book('orgullo', 'Orgullo y prejuicio', 'Jane Austen', { rating: 4, pages: 420, dateRead: '2025-05-05', dateAdded: '2025-01-10' }),
  book(ILIADA, 'La Ilíada', 'Homero', { rating: 3, pages: 400, dateAdded: '2024-09-19', shelf: 'currently-reading', shelfPosition: 2 }),
  book('persuasion', 'Persuasión', 'Jane Austen', { rating: 5, pages: 280, dateRead: '2024-06-01', dateAdded: '2024-05-01' }),
  book('electra', 'Electra', 'Sófocles', { rating: 2, pages: 120, dateRead: '2024-03-10', dateAdded: '2024-03-01' }),
  book('dracula', 'Drácula', 'Bram Stoker', { rating: 4, pages: 400, dateAdded: '2023-08-15' }),
  book('edipo', 'Edipo rey', 'Sófocles', { rating: 3, dateAdded: '2023-08-15' }),
  book('antigona', 'Antígona', 'Sófocles', { rating: 2, pages: 100, dateAdded: '2023-08-14' }),
]

export const TEST_HISTORY: ProgressLog = {
  [QUIJOTE]: [{ date: '2024-12-31', page: 500 }],
  [ILIADA]: [{ date: '2024-09-19', page: 80 }],
  [WALDEN]: [{ date: '2025-12-12', page: 140 }],
  [EMMA]: [{ date: '2026-09-06', page: 60 }],
}
