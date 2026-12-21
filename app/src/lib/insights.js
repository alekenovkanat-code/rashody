import { daysInMonth, shiftMonth } from './dates.js'
import { normalize } from './quickEntry.js'
import { sumExpenses } from './summary.js'

const MAX_MONTHLY = 4

// Делит остаток бюджета на оставшиеся дни месяца вместе с сегодняшним; без копеек
export function getDailyAllowance(balance, today) {
  if (balance <= 0n) return null
  const daysLeft = daysInMonth(today.slice(0, 7)) - Number(today.slice(8)) + 1
  const minor = (balance / BigInt(daysLeft) / 100n) * 100n
  return minor > 0n ? { minor, daysLeft } : null
}

// Сравнивает траты с прошлым месяцем к тому же числу; null — сравнивать не с чем
export function compareToPrevious(expenses, today) {
  const month = today.slice(0, 7)
  const previousMonth = shiftMonth(month, -1)
  if (!previousMonth) return null
  const day = Math.min(Number(today.slice(8)), daysInMonth(previousMonth))
  const previousDate = `${previousMonth}-${String(day).padStart(2, '0')}`
  const previous = sumExpenses(expenses.filter(({ date }) => date.slice(0, 7) === previousMonth && date <= previousDate))
  if (previous === 0n) return null
  const current = sumExpenses(expenses.filter(({ date }) => date.slice(0, 7) === month && date <= today))
  return { difference: current - previous, date: previousDate }
}

// Находит траты, которые были ровно по разу в двух прошлых месяцах, а в этом ещё нет
export function findMonthlyExpenses(expenses, today) {
  const month = today.slice(0, 7)
  const groups = new Map()
  for (const expense of expenses) {
    const name = normalize(expense.comment).trim()
    if (name === '') continue
    const key = JSON.stringify([name, expense.category])
    groups.set(key, [...(groups.get(key) ?? []), expense])
  }
  // Возвращает траты группы за указанный месяц
  const pick = (group, target) => group.filter(({ date }) => date.slice(0, 7) === target)
  const [previous, earlier] = [shiftMonth(month, -1), shiftMonth(month, -2)]
  return [...groups.values()]
    .filter((group) => pick(group, previous).length === 1 && pick(group, earlier).length === 1 && pick(group, month).length === 0)
    .map((group) => pick(group, previous)[0])
    .sort((first, second) => second.minor - first.minor)
    .slice(0, MAX_MONTHLY)
}
