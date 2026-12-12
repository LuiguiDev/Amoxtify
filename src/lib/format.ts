const integer = new Intl.NumberFormat('es-MX')
const decimal = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 1, maximumFractionDigits: 2 })

export const formatNumber = (n: number) => integer.format(n)

export const formatRating = (n: number) => decimal.format(n)

export const countLabel = (n: number, one: string, many: string) => `${formatNumber(n)} ${n === 1 ? one : many}`

const shortDate = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

export const formatDate = (iso: string) => shortDate.format(new Date(`${iso}T00:00:00Z`))
