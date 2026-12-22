import { categoryName } from './constants.js'
import { formatTotal } from './money.js'
import { sumExpenses } from './summary.js'

const MONTH_NAMES = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']
const MONTH_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']

// Возвращает название месяца: март
export function monthName(month) {
  return MONTH_NAMES[Number(month.slice(5)) - 1]
}

// Возвращает короткое название месяца для подписи столбика: мар
export function monthShort(month) {
  return MONTH_SHORT[Number(month.slice(5)) - 1]
}

// Находит месяц с самой большой или самой маленькой суммой среди месяцев с тратами
function pickMonth(activeMonths, isBetter) {
  return activeMonths.reduce((best, item) => (best === null || isBetter(item.total, best.total) ? item : best), null)
}

// Возвращает строку о копилке за год
export function savedText(saved) {
  return saved < 0n ? `Взято из копилки: ${formatTotal(-saved)}` : `Отложено в копилку: ${formatTotal(saved)}`
}

// Отбирает траты года
function expensesOfYear(expenses, year) {
  return expenses.filter((expense) => expense.date.slice(0, 4) === year)
}

// Считает долю части от целого в процентах
function percentOf(part, whole) {
  return whole > 0n ? Math.round((Number(part) * 100) / Number(whole)) : 0
}

// Считает траты по каждому из 12 месяцев года
function totalsByMonth(yearExpenses, year) {
  return Array.from({ length: 12 }, (_, index) => {
    const month = `${year}-${String(index + 1).padStart(2, '0')}`
    return { month, total: sumExpenses(yearExpenses.filter((expense) => expense.date.slice(0, 7) === month)) }
  })
}

// Находит три категории года с самыми большими тратами
function topCategoriesOfYear(yearExpenses, total) {
  const amounts = new Map()
  for (const expense of yearExpenses) {
    amounts.set(expense.category, (amounts.get(expense.category) ?? 0n) + BigInt(expense.minor))
  }
  return [...amounts]
    .sort(([, a], [, b]) => (a === b ? 0 : a > b ? -1 : 1))
    .slice(0, 3)
    .map(([category, amount]) => ({ name: categoryName(category), amount, share: percentOf(amount, total) }))
}

// Сравнивает год с прошлым; пустая строка — в прошлом году трат не было
function compareWithYear(total, previousTotal, previousYear) {
  if (previousTotal === 0n) return ''
  const difference = total - previousTotal
  if (difference === 0n) return `Столько же, сколько в ${previousYear}`
  const amount = formatTotal(difference < 0n ? -difference : difference)
  return `На ${amount} ${difference > 0n ? 'больше' : 'меньше'}, чем в ${previousYear}`
}

// Считает, сколько отложено в копилку за год; null — целей в копилке нет
function savedInYear(goals, year) {
  if (!goals.length) return null
  return goals
    .flatMap((goal) => goal.deposits)
    .filter((move) => move.date.slice(0, 4) === year)
    .reduce((sum, move) => sum + BigInt(move.minor), 0n)
}

// Собирает итоги года: сумма, среднее, месяцы, категории, сравнение и копилка
export function buildYearReport(expenses, goals, year) {
  const yearExpenses = expensesOfYear(expenses, year)
  const total = sumExpenses(yearExpenses)
  const months = totalsByMonth(yearExpenses, year)
  const activeMonths = months.filter((item) => item.total > 0n)
  const count = BigInt(activeMonths.length)
  // Среднее округляется до целых тенге: 100 тиын в тенге
  const average = count > 0n ? ((total + count * 50n) / (count * 100n)) * 100n : 0n
  const previousYear = String(Number(year) - 1)
  return {
    year,
    total,
    average,
    months,
    activeMonths,
    maxTotal: months.reduce((max, item) => (item.total > max ? item.total : max), 0n),
    priciest: pickMonth(activeMonths, (a, b) => a > b),
    cheapest: pickMonth(activeMonths, (a, b) => a < b),
    topCategories: topCategoriesOfYear(yearExpenses, total),
    comparison: compareWithYear(total, sumExpenses(expensesOfYear(expenses, previousYear)), previousYear),
    saved: savedInYear(goals, year),
  }
}

// Собирает текст итогов года для копирования
export function buildYearText(report) {
  if (report.total === 0n) return `В ${report.year} году трат пока нет.`
  return [
    `Итоги ${report.year} года`,
    `Потрачено: ${formatTotal(report.total)}`,
    `В среднем в месяц: ${formatTotal(report.average)}`,
    `Самый дорогой месяц: ${monthName(report.priciest.month)} — ${formatTotal(report.priciest.total)}`,
    `Самый экономный месяц: ${monthName(report.cheapest.month)} — ${formatTotal(report.cheapest.total)}`,
    'Самые затратные категории:',
    ...report.topCategories.map((item) => `${item.name} — ${formatTotal(item.amount)} (${item.share}%)`),
    ...(report.comparison ? [report.comparison] : []),
    ...(report.saved === null ? [] : [savedText(report.saved)]),
  ].join('\n')
}
