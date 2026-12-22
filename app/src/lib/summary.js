import { categoryName } from './constants.js'
import { mergeCategories } from './categories.js'
import { daysInMonth, formatMonth, shiftMonth } from './dates.js'
import { formatTotal } from './money.js'
import { hasTag } from './tags.js'

// Отбирает траты месяца
function expensesOfMonth(expenses, month) {
  return expenses.filter((expense) => expense.date.slice(0, 7) === month)
}

// Складывает суммы трат
export function sumExpenses(expenses) {
  return expenses.reduce((sum, expense) => sum + BigInt(expense.minor), 0n)
}

// Считает итоги месяца: траты, категории, лимиты и суммы по дням
export function summarizeMonth(expenses, budgets, month, categories = []) {
  const monthExpenses = expensesOfMonth(expenses, month)
  const limits = budgets[month] || {}
  const daily = Array.from({ length: daysInMonth(month) }, () => 0n)
  for (const expense of monthExpenses) daily[Number(expense.date.slice(8)) - 1] += BigInt(expense.minor)
  const total = sumExpenses(monthExpenses)
  const budgetTotal = Object.values(limits).reduce((sum, minor) => sum + BigInt(minor), 0n)
  return {
    monthExpenses,
    daily,
    total,
    limits,
    limitCount: Object.keys(limits).length,
    budgetTotal,
    balance: budgetTotal - total,
    categories: mergeCategories([...categories, ...expenses.map((expense) => expense.category),
      ...Object.values(budgets).flatMap((monthLimits) => Object.keys(monthLimits))]).map((category) => ({
      category,
      amount: sumExpenses(monthExpenses.filter((expense) => expense.category === category)),
    })),
  }
}

// Отбирает траты по категории, комментарию и метке, новые даты сверху
export function filterExpenses(expenses, search, category, tag = '') {
  const query = search.trim().toLocaleLowerCase('ru-RU')
  return expenses
    .filter((expense) => (!category || expense.category === category) && (!query || expense.comment.toLocaleLowerCase('ru-RU').includes(query)))
    .filter((expense) => !tag || hasTag(expense, tag))
    .sort((a, b) => b.date.localeCompare(a.date))
}

// Сравнивает две суммы по убыванию
function compareAmounts(a, b) {
  if (a.amount === b.amount) return 0
  return a.amount > b.amount ? -1 : 1
}

// Собирает тексты отчёта за месяц
export function buildReport(expenses, summary, month) {
  const topCategories = summary.categories
    .filter(({ amount }) => amount > 0n)
    .sort(compareAmounts)
    .slice(0, 3)
    .map(({ category, amount }) => `${categoryName(category)} — ${formatTotal(amount)}`)
  // У января первого года нет предыдущего месяца: сравнение идёт с нулём
  const previousTotal = sumExpenses(expensesOfMonth(expenses, shiftMonth(month, -1)))
  const difference = summary.total - previousTotal
  const change = difference === 0n
    ? 'Без изменений'
    : `На ${formatTotal(difference < 0n ? -difference : difference)} ${difference > 0n ? 'больше' : 'меньше'}`
  const total = `Итого: ${formatTotal(summary.total)}`
  const comparison = `Прошлый месяц: ${formatTotal(previousTotal)}. ${change}.`
  const text = [
    `Отчёт за ${formatMonth(month)}`,
    total,
    'Самые затратные категории:',
    ...(topCategories.length ? topCategories : ['Расходов нет.']),
    comparison,
  ].join('\n')
  return { total, topCategories, comparison, text }
}
