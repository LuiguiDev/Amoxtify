const integer = new Intl.NumberFormat('es-MX')
const decimal = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 2 })

export const formatNumber = (n: number) => integer.format(n)

export const formatRating = (n: number) => decimal.format(n)

export const countLabel = (n: number, one: string, many: string) => `${formatNumber(n)} ${n === 1 ? one : many}`

export function initials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean)
  return (words.length > 1 ? `${words[0][0]}${words[words.length - 1][0]}` : (words[0]?.[0] ?? '?')).toUpperCase()
}

const shortDate = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

export const formatDate = (iso: string) => shortDate.format(new Date(`${iso}T00:00:00Z`))

const monthYear = new Intl.DateTimeFormat('es-MX', { month: 'short', year: 'numeric', timeZone: 'UTC' })

export const formatMonthYear = (date: string) => (date.length < 7 ? date.slice(0, 4) : monthYear.format(new Date(`${date.slice(0, 7)}-01T00:00:00Z`)))

const monthName = new Intl.DateTimeFormat('es-MX', { month: 'long', timeZone: 'UTC' })

export const MONTH_NAMES = Array.from({ length: 12 }, (_, month) => {
  const name = monthName.format(Date.UTC(2000, month, 1))
  return name.charAt(0).toUpperCase() + name.slice(1)
})
