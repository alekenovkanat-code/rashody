const dayMonthFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' })
const MONTHS_IN = [
  'январе', 'феврале', 'марте', 'апреле', 'мае', 'июне',
  'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре',
]
const MONTHS_OF = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
]
const MONTHS_TO = [
  'январю', 'февралю', 'марту', 'апрелю', 'маю', 'июню',
  'июлю', 'августу', 'сентябрю', 'октябрю', 'ноябрю', 'декабрю',
]
const monthFormat = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' })
const monthNameFormat = new Intl.DateTimeFormat('ru-RU', { month: 'long' })

// Возвращает местную дату в виде год-месяц-день
export function localDate(date) {
  return `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// Возвращает текущий месяц в виде год-месяц
export function currentMonth() {
  return localDate(new Date()).slice(0, 7)
}

// Проверяет правильность даты
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false
  const date = new Date(`${value}T12:00:00`)
  return !Number.isNaN(date.getTime()) && localDate(date) === value
}

// Самая ранняя дата, которую можно ввести: раньше — скорее опечатка в годе
export const MIN_DATE = '2000-01-01'
export const OLD_DATE_ERROR = 'Проверьте год: дата не раньше 2000 года'

// Возвращает ошибку даты при сохранении траты через форму
export function expenseDateError(value) {
  if (!validDate(value)) return 'Укажите корректную дату.'
  if (value > localDate(new Date())) return 'Дата не должна быть в будущем'
  if (value < MIN_DATE) return OLD_DATE_ERROR
  return ''
}

// Проверяет правильность месяца
export function validMonth(month) {
  return month.length === 7 && validDate(`${month}-01`)
}

// Возвращает месяц со сдвигом или null за пределами календаря
export function shiftMonth(month, direction) {
  const [year, number] = month.split('-').map(Number)
  const index = (year - 1) * 12 + number - 1 + direction
  if (index < 0 || index >= 9999 * 12) return null
  return `${String(Math.floor(index / 12) + 1).padStart(4, '0')}-${String((index % 12) + 1).padStart(2, '0')}`
}

// Возвращает название месяца с годом
export function formatMonth(month) {
  return monthFormat.format(new Date(`${month}-01T12:00:00`))
}

// Возвращает месяц словом: «ноябрь 2026»; без года — «ноябрь»
export function formatMonthName(month, withYear = true) {
  const name = monthNameFormat.format(new Date(`${month}-01T12:00:00`))
  return withYear ? `${name} ${Number(month.slice(0, 4))}` : name
}

// Возвращает месяц для фразы «потрачено в декабре»
export function formatMonthIn(month) {
  return MONTHS_IN[Number(month.slice(5)) - 1]
}

// Возвращает месяц для фразы «итоги декабря»
export function formatMonthOf(month) {
  return MONTHS_OF[Number(month.slice(5)) - 1]
}

// Возвращает срок для фразы «к июню 2027»
export function formatMonthTo(month) {
  return `${MONTHS_TO[Number(month.slice(5)) - 1]} ${Number(month.slice(0, 4))}`
}

// Переводит дату из вида 2026-12-14 в вид 14.12.2026
export function formatDate(date) {
  return date.split('-').reverse().join('.')
}

// Возвращает дату словами без года: 21 ноября
export function formatDayMonth(date) {
  return dayMonthFormat.format(new Date(`${date}T12:00:00`))
}

// Возвращает число дней в месяце
export function daysInMonth(month) {
  const date = new Date(`${month}-01T12:00:00`)
  date.setMonth(date.getMonth() + 1, 0)
  return date.getDate()
}
