import { normalize } from './library'

const CYRILLIC: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'io', ж: 'zh', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n',
  о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'j', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '',
  э: 'e', ю: 'iu', я: 'ia',
}

const IOTATED: Record<string, string> = { е: 'ye', ё: 'yo', ю: 'yu', я: 'ya' }

const CYRILLIC_VOWELS = 'аеёиоуыэюя'

function transliterateWord(word: string): string {
  const lower = word.toLowerCase()
  return [...lower]
    .map((char, i) => {
      const [previous, next] = [lower[i - 1], lower[i + 1]]
      const latin =
        char === 'й' && i === lower.length - 1 && (previous === 'и' || previous === 'ы')
          ? ''
          : char in IOTATED && (!previous || CYRILLIC_VOWELS.includes(previous))
            ? IOTATED[char]
            : char === 'г' && next && 'еёи'.includes(next)
              ? 'gu'
              : (CYRILLIC[char] ?? char)
      return char === word[i] ? latin : latin.charAt(0).toUpperCase() + latin.slice(1)
    })
    .join('')
}

export const transliterate = (name: string) => name.replace(/\p{Script=Cyrillic}+/gu, transliterateWord)

const PARTICLES = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'e', 'da', 'di', 'du', 'le', 'van', 'von', 'der', 'den'])

interface NameToken {
  key: string
  initial: boolean
}

function phoneticKey(token: string): string {
  const simple = token.replace(/kh/g, 'h').replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/w/g, 'v').replace(/[jy]/g, 'i')
  return (simple[0] + simple.slice(1).replace(/[aeiouh]/g, '')).replace(/(.)\1+/g, '$1')
}

function nameTokens(name: string): NameToken[] {
  return normalize(transliterate(name))
    .split(' ')
    .filter((token) => token && !PARTICLES.has(token))
    .map((token) => ({ key: phoneticKey(token), initial: token.length === 1 }))
}

const sameToken = (a: NameToken, b: NameToken) => a.key === b.key || ((a.initial || b.initial) && a.key[0] === b.key[0])

function sameTokens(a: NameToken[], b: NameToken[]): boolean {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a]
  return short.some((token) => !token.initial) && short.every((token) => long.some((other) => sameToken(token, other)))
}

export const isSameAuthor = (a: string, b: string) => sameTokens(nameTokens(a), nameTokens(b))

export function unifyAuthors<T extends { author: string }>(books: T[]): T[] {
  const groups: { tokens: NameToken[]; names: string[] }[] = []
  for (const author of new Set(books.map((book) => book.author))) {
    const tokens = nameTokens(author)
    const group = groups.find((other) => sameTokens(other.tokens, tokens))
    if (group) group.names.push(author)
    else groups.push({ tokens, names: [author] })
  }
  const canonical = new Map(
    groups.flatMap(({ names }) => {
      const name = transliterate(names.find((alias) => transliterate(alias) === alias) ?? names[0])
      return names.map((alias) => [alias, name] as const)
    }),
  )
  return books.map((book) => {
    const author = canonical.get(book.author) ?? book.author
    return author === book.author ? book : { ...book, author }
  })
}

export function authorNames(books: { author: string }[]): string[] {
  const names = new Set(books.map((book) => book.author))
  names.delete('Autor desconocido')
  return [...names].sort((a, b) => a.localeCompare(b, 'es'))
}

export function findAuthor(name: string, authors: string[]): string | undefined {
  const tokens = nameTokens(name)
  return authors.find((author) => author === name.trim()) ?? authors.find((author) => sameTokens(nameTokens(author), tokens))
}
