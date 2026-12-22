import { localDate, validDate } from './dates.js'

const MONTHS = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
]
const DAYS_AGO = { сегодня: 0, вчера: 1, позавчера: 2 }
// Предлог перед датой убирается вместе с ней: «продукты 10000 на 01.12» → «продукты 10000»
const PREPOSITION = '(?:(?:на|за) )?'
const WORD = new RegExp(`(?:^| )${PREPOSITION}(сегодня|вчера|позавчера)(?= |$)`, 'i')
const NAMED = new RegExp(`(?:^| )${PREPOSITION}(\\d{1,2}) (${MONTHS.join('|')})(?= |$)`, 'i')
const NUMERIC = new RegExp(`(?:^| )${PREPOSITION}(\\d{1,2})\\.(\\d{2})(?:\\.(\\d{4}))?(?= |$)`)

// Возвращает дату на несколько дней раньше указанной
function shiftDays(date, days) {
  const result = new Date(`${date}T12:00:00`)
  result.setDate(result.getDate() - days)
  return localDate(result)
}

// Подбирает год: дата из прошлого года подходит, если с неё прошло не больше полугода
function resolveYear(day, month, today) {
  const year = Number(today.slice(0, 4))
  const tail = `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  const [current, previous] = [year, year - 1].map((item) => `${String(item).padStart(4, '0')}-${tail}`)
  if (validDate(current) && current <= today) return current
  if (validDate(previous) && previous >= shiftDays(today, 183)) return previous
  return validDate(current) ? current : null
}

// Собирает дату с годом: 02.12.2026 → 2026-12-02; null — такой даты нет
function exactDate(day, month, year) {
  const date = `${year}-${month}-${day.padStart(2, '0')}`
  return validDate(date) ? date : null
}

// Находит в тексте дату и возвращает её вместе с остальным текстом; без даты date равен null
export function extractDate(text, today) {
  const word = text.match(WORD)
  const named = text.match(NAMED)
  const numeric = text.match(NUMERIC)
  const options = [
    word && { found: word[0], date: shiftDays(today, DAYS_AGO[word[1].toLowerCase()]) },
    named && { found: named[0], date: resolveYear(Number(named[1]), MONTHS.indexOf(named[2].toLowerCase()) + 1, today) },
    numeric && { found: numeric[0], date: numeric[3] ? exactDate(numeric[1], numeric[2], numeric[3]) : resolveYear(Number(numeric[1]), Number(numeric[2]), today) },
  ]
  const match = options.find((option) => option?.date)
  if (!match) return { date: null, rest: text }
  return { date: match.date, rest: text.replace(match.found, ' ').replace(/ +/g, ' ').trim() }
}
