import { expenseDateError, validDate } from './dates.js'
import { formatTotal, goalAmountError, wholeAmountToMinor } from './money.js'

// Долги хранятся отдельно от трат: они не трата и не попадают в итоги, а старая страница работает как раньше
export const DEBTS_KEY = 'rashody.debts.v1'
export const MAX_DEBTS = 200
export const MAX_PERSON = 50
export const MAX_DEBT_COMMENT = 100
// owed — мне должны, owe — я должен
export const DIRECTIONS = ['owed', 'owe']
// Событие внутри вкладки: долги заменены, например из резервной копии
const DEBTS_CHANGED = 'rashody-debts-changed'

// Проверяет, что сумма — целое число тиынов больше нуля
function validMinor(minor) {
  return Number.isSafeInteger(minor) && minor > 0
}

// Проверяет возврат части долга: дата и сумма
function validPayment(payment) {
  return typeof payment === 'object' && payment !== null && typeof payment.date === 'string' && validDate(payment.date)
    && validMinor(payment.minor)
}

// Проверяет один долг из хранилища
function validDebt(debt) {
  return typeof debt === 'object' && debt !== null
    && typeof debt.id === 'string' && debt.id !== ''
    && typeof debt.person === 'string' && debt.person.trim() !== '' && debt.person.length <= MAX_PERSON
    && validMinor(debt.minor)
    && DIRECTIONS.includes(debt.direction)
    && typeof debt.date === 'string' && validDate(debt.date)
    && typeof debt.comment === 'string' && debt.comment.length <= MAX_DEBT_COMMENT
    && Array.isArray(debt.payments) && debt.payments.every(validPayment)
    && debt.payments.reduce((sum, payment) => sum + payment.minor, 0) <= debt.minor
    && (debt.closed === null || (typeof debt.closed === 'string' && validDate(debt.closed)))
}

// Проверяет список долгов из хранилища или резервной копии
export function validDebts(debts) {
  return Array.isArray(debts) && debts.length <= MAX_DEBTS && debts.every(validDebt)
}

// Читает долги; readable: false — данные повреждены или хранилище недоступно
export function readDebts() {
  try {
    const text = localStorage.getItem(DEBTS_KEY)
    if (text === null) return { debts: [], readable: true }
    const debts = JSON.parse(text)
    return validDebts(debts) ? { debts, readable: true } : { debts: [], readable: false }
  } catch {
    return { debts: [], readable: false }
  }
}

// Записывает долги; при ошибке хранилища бросает исключение
export function writeDebts(debts) {
  localStorage.setItem(DEBTS_KEY, JSON.stringify(debts))
}

// Сообщает открытой странице, что долги заменены не через карточку долгов
export function announceDebtsChanged() {
  window.dispatchEvent(new Event(DEBTS_CHANGED))
}

// Подписывает на замену долгов в этой вкладке; возвращает отписку
export function listenDebtsChanged(handler) {
  window.addEventListener(DEBTS_CHANGED, handler)
  return () => window.removeEventListener(DEBTS_CHANGED, handler)
}

// Проверяет поля нового долга и возвращает подсказки; пустые строки — ошибок нет
export function debtDraftErrors(draft) {
  const person = draft.person.trim()
  return {
    person: person === '' ? 'Напишите, кто' : person.length > MAX_PERSON ? `Не длиннее ${MAX_PERSON} символов` : '',
    amount: goalAmountError(draft.amount),
    date: expenseDateError(draft.date),
    comment: draft.comment.trim().length > MAX_DEBT_COMMENT ? `Комментарий не длиннее ${MAX_DEBT_COMMENT} символов` : '',
  }
}

// Создаёт долг из проверенных полей формы
export function createDebt(draft) {
  const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  return {
    id,
    person: draft.person.trim(),
    minor: wholeAmountToMinor(draft.amount),
    direction: draft.direction,
    date: draft.date,
    comment: draft.comment.trim(),
    payments: [],
    closed: null,
  }
}

// Считает, сколько ещё осталось вернуть
export function getRemaining(debt) {
  return debt.minor - debt.payments.reduce((sum, payment) => sum + payment.minor, 0)
}

// Расставляет долги: открытые сверху, внутри — новые даты сверху
export function sortDebts(debts) {
  return [...debts].sort((a, b) => (a.closed === null) !== (b.closed === null)
    ? (a.closed === null ? -1 : 1)
    : b.date.localeCompare(a.date))
}

// Проверяет сумму возврата: целые тенге и не больше остатка
export function paymentAmountError(value, remaining) {
  const error = goalAmountError(value)
  if (error) return error
  return wholeAmountToMinor(value) > remaining ? `Можно не больше ${formatTotal(remaining)}` : ''
}

// Складывает остатки открытых долгов: сколько должны вам и сколько должны вы
export function summarizeDebts(debts) {
  const open = debts.filter((debt) => debt.closed === null)
  const total = (direction) => open.filter((debt) => debt.direction === direction).reduce((sum, debt) => sum + getRemaining(debt), 0)
  return { owed: total('owed'), owe: total('owe'), count: open.length }
}
