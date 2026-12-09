import { parseGoodreadsCsv } from '../lib/goodreads'
import csv from './goodreads.csv?raw'

export { MOCK_PROGRESS } from './mockProgress'

export const CSV_BOOKS = parseGoodreadsCsv(csv)
