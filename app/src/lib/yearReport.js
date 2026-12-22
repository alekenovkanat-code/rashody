import { categoryName } from './constants.js'
import { formatTotal } from './money.js'
import { sumExpenses } from './summary.js'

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
  const average = count > 0n ? (total + count / 2n) / count : 0n
  const previousYear = String(Number(year) - 1)
  return {
    year,
    total,
    average,
    months,
    activeMonths,
    topCategories: topCategoriesOfYear(yearExpenses, total),
    comparison: compareWithYear(total, sumExpenses(expensesOfYear(expenses, previousYear)), previousYear),
    saved: savedInYear(goals, year),
  }
}
