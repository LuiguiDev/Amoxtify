import { describe, expect, it } from 'vitest'
import { TEST_BOOKS } from '../lib/testLibrary'
import { detailsFormFromBook, editionPatch, parseIsbn, submissionFromForm } from './bookDetails'

const book = { ...TEST_BOOKS[0], currentPage: 0, history: [], cover: null, opinion: '' }

describe('parseIsbn', () => {
  it('acepta 10 o 13 dígitos, con o sin guiones', () => {
    expect(parseIsbn('978-0-14-143958-7')).toEqual({ isbn: null, isbn13: '9780141439587' })
    expect(parseIsbn(' 0 14 143958 x ')).toEqual({ isbn: '014143958X', isbn13: null })
  })

  it('ignora un ISBN vacío o incompleto', () => {
    for (const text of ['', '  ', '97801414', '978014143958X', 'hola']) expect(parseIsbn(text)).toEqual({ isbn: null, isbn13: null })
  })
})

describe('ISBN en el formulario', () => {
  it('no cambia el libro si no se toca', () => {
    const { draft } = submissionFromForm(detailsFormFromBook(book), [])
    expect(editionPatch(book, draft)).toEqual({})
  })

  it('guarda el ISBN nuevo y permite borrarlo', () => {
    const form = detailsFormFromBook(book)
    expect(form.isbnText).toBe('9780141439587')
    const patch = (isbnText: string) => editionPatch(book, submissionFromForm({ ...form, isbnText, ...parseIsbn(isbnText) }, []).draft)
    expect(patch('978-84-376-0494-7')).toEqual({ isbn13: '9788437604947' })
    expect(patch('')).toEqual({ isbn13: null })
  })
})
