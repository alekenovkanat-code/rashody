import { categoryName } from './constants.js'
import { formatDate } from './dates.js'

// Знак порядка байтов: по нему Excel понимает, что файл в UTF-8
const BOM = '\uFEFF'
const HEADER = ['Дата', 'Категория', 'Комментарий', 'Сумма, ₸']

// Записывает сумму в тиынах числом для Excel: 5000 или 1250,5
export function formatCsvAmount(minor) {
  const value = BigInt(minor)
  const sign = value < 0n ? '-' : ''
  const whole = (value < 0n ? -value : value) / 100n
  const cents = String((value < 0n ? -value : value) % 100n).padStart(2, '0').replace(/0+$/, '')
  return `${sign}${whole}${cents ? `,${cents}` : ''}`
}

// Ставит апостроф перед текстом, который Excel принял бы за формулу: =1+1 останется текстом
function protectText(text) {
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
}

// Берёт ячейку в кавычки, если в ней есть ; кавычки или перенос строки
function escapeCell(text) {
  return /[;"\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

// Отбирает траты месяца (2026-12) или года (2026), старые даты сверху
export function expensesOfPeriod(expenses, period) {
  return expenses
    .filter((expense) => expense.date.startsWith(period))
    .sort((a, b) => a.date.localeCompare(b.date))
}

// Собирает текст таблицы CSV с итоговой строкой
export function buildCsv(expenses) {
  const total = expenses.reduce((sum, expense) => sum + BigInt(expense.minor), 0n)
  const rows = [
    HEADER,
    ...expenses.map((expense) => [formatDate(expense.date), protectText(categoryName(expense.category)), protectText(expense.comment), formatCsvAmount(expense.minor)]),
    ['Итого', '', '', formatCsvAmount(total)],
  ]
  return BOM + rows.map((row) => row.map(escapeCell).join(';')).join('\r\n') + '\r\n'
}
