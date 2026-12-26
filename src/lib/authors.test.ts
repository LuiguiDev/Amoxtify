import { describe, expect, it } from 'vitest'
import { authorNames, findAuthor, isSameAuthor, transliterate, unifyAuthors } from './authors'

describe('transliterate', () => {
  it('writes Cyrillic names the way Spanish editions do', () => {
    expect(transliterate('Фёдор Михайлович Достоевский')).toBe('Fiodor Mijailovich Dostoyevski')
    expect(transliterate('Антон Чехов')).toBe('Anton Chejov')
    expect(transliterate('Лев Толстой')).toBe('Lev Tolstoi')
    expect(transliterate('Иван Тургенев')).toBe('Ivan Turguenev')
    expect(transliterate('Максим Горький')).toBe('Maksim Gorki')
  })

  it('leaves Latin names untouched', () => {
    expect(transliterate('Fiódor Dostoyevski')).toBe('Fiódor Dostoyevski')
  })
})

describe('isSameAuthor', () => {
  it('recognizes spellings and transliterations of the same author', () => {
    const variants = ['Fyodor Dostoevsky', 'Фёдор Достоевский', 'F. M. Dostojewskij', 'Dostoievski', 'Fédor Dostoïevski', 'Fiodor Mijailovich Dostoievski']
    for (const variant of variants) expect(isSameAuthor('Fiódor Dostoyevski', variant), variant).toBe(true)
    expect(isSameAuthor('Antón Chéjov', 'Anton Chekhov')).toBe(true)
    expect(isSameAuthor('Mijaíl Bulgákov', 'Михаил Булгаков')).toBe(true)
    expect(isSameAuthor('Homero', 'Homer')).toBe(true)
    expect(isSameAuthor('Stephen Hawking', 'Stephen W. Hawking')).toBe(true)
    expect(isSameAuthor('Miguel de Cervantes', 'Miguel Cervantes Saavedra')).toBe(true)
  })

  it('keeps different people apart', () => {
    expect(isSameAuthor('Lucy Hawking', 'Stephen Hawking')).toBe(false)
    expect(isSameAuthor('Albert Camus', 'Albert Einstein')).toBe(false)
    expect(isSameAuthor('HBR', 'Harvard Business Review')).toBe(false)
    expect(isSameAuthor('J.', 'James Clear')).toBe(false)
  })
})

describe('unifyAuthors', () => {
  it('names every variant after the first Latin spelling', () => {
    const books = [{ author: 'Фёдор Достоевский' }, { author: 'Albert Camus' }, { author: 'Fiódor Dostoyevski' }, { author: 'Fyodor Dostoevsky' }]
    const unified = unifyAuthors(books)
    expect(unified.map((book) => book.author)).toEqual(['Fiódor Dostoyevski', 'Albert Camus', 'Fiódor Dostoyevski', 'Fiódor Dostoyevski'])
    expect(unified[1]).toBe(books[1])
  })

  it('transliterates authors only known by their Cyrillic name', () => {
    expect(unifyAuthors([{ author: 'Лев Толстой' }])).toEqual([{ author: 'Lev Tolstoi' }])
  })

  it('does not merge different authors', () => {
    const names = ['Albert Camus', 'Bram Stoker', 'Harvard Business Review', 'Henry James', 'Homero', 'Jane Austen', 'Matt Haig', 'Miguel de Cervantes', 'Miguel Ruiz', 'RBA', 'Sófocles', 'Stephen W. Hawking']
    expect(authorNames(unifyAuthors(names.map((author) => ({ author }))))).toEqual(names)
  })
})

describe('findAuthor', () => {
  const authors = authorNames([{ author: 'Stephen W. Hawking' }, { author: 'Lucy Hawking' }, { author: 'Autor desconocido' }, { author: 'Fiódor Dostoyevski' }])

  it('lists the authors alphabetically without the unknown one', () => {
    expect(authors).toEqual(['Fiódor Dostoyevski', 'Lucy Hawking', 'Stephen W. Hawking'])
  })

  it('finds the library spelling of an author', () => {
    expect(findAuthor('fyodor dostoevsky ', authors)).toBe('Fiódor Dostoyevski')
    expect(findAuthor('Stephen Hawking', authors)).toBe('Stephen W. Hawking')
    expect(findAuthor('Lucy Hawking ', authors)).toBe('Lucy Hawking')
    expect(findAuthor('Albert Camus', authors)).toBeUndefined()
  })
})
