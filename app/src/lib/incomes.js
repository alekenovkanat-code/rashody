import { expenseDateError, validDate } from './dates.js'
import { newExpenseAmountError, wholeAmountToMinor } from './money.js'

// Доходы хранятся отдельно от трат: формат трат и старая страница не меняются
export const INCOMES_KEY = 'rashody.incomes.v1'
export const MAX_INCOME_SOURCE = 50
// Сумма дохода — как у траты: целые тенге до 10 000 000
const MAX_INCOME_MINOR = 10000000 * 100

// Проверяет один доход из хранилища
function validIncome(item) {
  return typeof item === 'object' && item !== null
    && typeof item.id === 'string' && item.id !== ''
    && typeof item.source === 'string' && item.source.trim() !== '' && item.source.length <= MAX_INCOME_SOURCE
    && Number.isSafeInteger(item.minor) && item.minor > 0 && item.minor <= MAX_INCOME_MINOR && item.minor % 100 === 0
    && typeof item.date === 'string' && validDate(item.date)
}

// Проверяет список доходов из хранилища
export function validIncomes(items) {
  return Array.isArray(items) && items.every(validIncome)
}

// Читает доходы; readable: false — данные повреждены или хранилище недоступно
export function readIncomes() {
  try {
    const text = localStorage.getItem(INCOMES_KEY)
    if (text === null) return { incomes: [], readable: true }
    const incomes = JSON.parse(text)
    return validIncomes(incomes) ? { incomes, readable: true } : { incomes: [], readable: false }
  } catch {
    return { incomes: [], readable: false }
  }
}

// Записывает доходы; при ошибке хранилища бросает исключение
export function writeIncomes(incomes) {
  localStorage.setItem(INCOMES_KEY, JSON.stringify(incomes))
}

// Возвращает подсказку для источника дохода
function sourceError(value) {
  const trimmed = value.trim()
  if (trimmed === '') return 'Введите источник дохода'
  return trimmed.length > MAX_INCOME_SOURCE ? `Источник — не больше ${MAX_INCOME_SOURCE} символов` : ''
}

// Проверяет поля дохода и возвращает подсказки; пустые строки — ошибок нет
export function incomeDraftErrors(draft) {
  return {
    amount: newExpenseAmountError(draft.amount),
    source: sourceError(draft.source),
    date: expenseDateError(draft.date),
  }
}

// Собирает доход из проверенных полей формы
export function buildIncome(draft) {
  return {
    id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    source: draft.source.trim(),
    minor: wholeAmountToMinor(draft.amount),
    date: draft.date,
  }
}

// Возвращает доходы месяца: новые по дате сверху, при одной дате — записанные позже сверху
export function monthIncomes(incomes, month) {
  return incomes.filter((item) => item.date.slice(0, 7) === month).reverse()
    .sort((a, b) => b.date.localeCompare(a.date))
}

// Складывает суммы доходов
export function incomesTotal(incomes) {
  return incomes.reduce((sum, item) => sum + item.minor, 0)
}
