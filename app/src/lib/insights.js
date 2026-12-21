import { daysInMonth, shiftMonth } from './dates.js'
import { sumExpenses } from './summary.js'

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
