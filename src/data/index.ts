import { parseGoodreadsCsv } from '../lib/goodreads'
import csv from './goodreads.csv?raw'

export { MOCK_HISTORY, MOCK_PROGRESS } from './mockProgress'

export const CSV_BOOKS = parseGoodreadsCsv(csv)
