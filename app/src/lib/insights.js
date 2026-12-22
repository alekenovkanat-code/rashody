import { getShare } from './blocks.js'
import { daysInMonth, localDate, shiftMonth } from './dates.js'
import { expenseKey, hasWords } from './sameExpense.js'
import { sumExpenses, summarizeMonth } from './summary.js'

const MAX_MONTHLY = 4
// Сколько первых дней месяца видны итоги прошлого
const RESULT_DAYS = 7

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
    // Трата без слов в комментарии (пустой, «🎬», «+++») кнопку «Каждый месяц» не даёт
    if (!hasWords(expense.comment)) continue
    const key = expenseKey(expense.comment, expense.category)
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

// Готовит итоги прошлого месяца для первых дней нового; null — показывать нечего
export function getMonthResult(expenses, budgets, today) {
  if (Number(today.slice(8)) > RESULT_DAYS) return null
  const month = shiftMonth(today.slice(0, 7), -1)
  if (!month) return null
  const summary = summarizeMonth(expenses, budgets, month)
  if (summary.total === 0n) return null
  const top = summary.categories.reduce((best, item) => (item.amount > best.amount ? item : best))
  const earlierMonth = shiftMonth(month, -1)
  const earlierTotal = earlierMonth ? sumExpenses(expenses.filter(({ date }) => date.slice(0, 7) === earlierMonth)) : 0n
  return {
    month,
    total: summary.total,
    top: { category: top.category, amount: top.amount, share: Math.round(getShare(top.amount, summary.total)) },
    comparison: earlierTotal > 0n ? { month: earlierMonth, difference: summary.total - earlierTotal } : null,
    balance: summary.limitCount > 0 ? summary.balance : null,
  }
}

const WEEK_DAYS_TO = ['понедельнику', 'вторнику', 'среде', 'четвергу', 'пятнице', 'субботе', 'воскресенью']
const PAST_WEEKS = 4

// Сдвигает дату вида 2026-12-24 на заданное число дней
function shiftDate(date, days) {
  const next = new Date(`${date}T12:00:00`)
  next.setDate(next.getDate() + days)
  return localDate(next)
}

// Складывает траты с первой по последнюю дату включительно
function sumBetween(expenses, from, to) {
  return sumExpenses(expenses.filter((expense) => expense.date >= from && expense.date <= to))
}

// Сравнивает траты с понедельника по сегодня со средним за 4 прошлые недели к тому же дню; null — раньше трат не было
export function getWeekPace(expenses, today) {
  const dayIndex = (new Date(`${today}T12:00:00`).getDay() + 6) % 7
  const monday = shiftDate(today, -dayIndex)
  const current = sumBetween(expenses, monday, today)
  let pastTotal = 0n
  for (let week = 1; week <= PAST_WEEKS; week += 1) {
    pastTotal += sumBetween(expenses, shiftDate(monday, -7 * week), shiftDate(today, -7 * week))
  }
  if (pastTotal === 0n) return null
  // Среднее округляется до целых тенге: 100 тиын в тенге
  const usual = ((pastTotal + BigInt(PAST_WEEKS) * 50n) / (BigInt(PAST_WEEKS) * 100n)) * 100n
  return { current, usual, dayTo: WEEK_DAYS_TO[dayIndex], isOver: current * 100n >= usual * 120n && current > 0n }
}
