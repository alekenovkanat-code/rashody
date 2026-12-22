import { validCategory } from './categories.js'
import { daysInMonth, localDate } from './dates.js'
import { formatForInput, newExpenseAmountError, wholeAmountToMinor } from './money.js'
import { normalize } from './quickEntry.js'

// Подписки хранятся отдельно от трат: трата появляется только по нажатию, а старая страница работает как раньше
export const SUBSCRIPTIONS_KEY = 'rashody.subscriptions.v1'
export const MAX_SUBSCRIPTIONS = 100
export const MAX_SUBSCRIPTION_NAME = 50
// Сумма подписки — как у траты: целые тенге до 10 000 000
const MAX_SUBSCRIPTION_MINOR = 10000000 * 100
// Событие внутри вкладки: подписки заменены, например из резервной копии
const SUBSCRIPTIONS_CHANGED = 'rashody-subscriptions-changed'

// Проверяет день списания: целое число от 1 до 31
function validDay(day) {
  return Number.isInteger(day) && day >= 1 && day <= 31
}

// Проверяет одну подписку из хранилища
function validSubscription(item) {
  return typeof item === 'object' && item !== null
    && typeof item.id === 'string' && item.id !== ''
    && typeof item.name === 'string' && item.name.trim() !== '' && item.name.length <= MAX_SUBSCRIPTION_NAME
    && Number.isSafeInteger(item.minor) && item.minor > 0 && item.minor <= MAX_SUBSCRIPTION_MINOR && item.minor % 100 === 0
    && validCategory(item.category)
    && validDay(item.day)
}

// Проверяет список подписок из хранилища или резервной копии
export function validSubscriptions(items) {
  return Array.isArray(items) && items.length <= MAX_SUBSCRIPTIONS && items.every(validSubscription)
}

// Читает подписки; readable: false — данные повреждены или хранилище недоступно
export function readSubscriptions() {
  try {
    const text = localStorage.getItem(SUBSCRIPTIONS_KEY)
    if (text === null) return { subscriptions: [], readable: true }
    const subscriptions = JSON.parse(text)
    return validSubscriptions(subscriptions) ? { subscriptions, readable: true } : { subscriptions: [], readable: false }
  } catch {
    return { subscriptions: [], readable: false }
  }
}

// Записывает подписки; при ошибке хранилища бросает исключение
export function writeSubscriptions(subscriptions) {
  localStorage.setItem(SUBSCRIPTIONS_KEY, JSON.stringify(subscriptions))
}

// Сообщает открытой странице, что подписки заменены не через карточку подписок
export function announceSubscriptionsChanged() {
  window.dispatchEvent(new Event(SUBSCRIPTIONS_CHANGED))
}

// Подписывает на замену подписок в этой вкладке; возвращает отписку
export function listenSubscriptionsChanged(handler) {
  window.addEventListener(SUBSCRIPTIONS_CHANGED, handler)
  return () => window.removeEventListener(SUBSCRIPTIONS_CHANGED, handler)
}

// Возвращает подсказку для дня списания
function dayError(value) {
  const trimmed = String(value).trim()
  if (trimmed === '') return 'Введите день от 1 до 31'
  const day = Number(trimmed)
  return Number.isNaN(day) || !validDay(day) ? 'День — число от 1 до 31' : ''
}

// Проверяет поля подписки и возвращает подсказки; пустые строки — ошибок нет
export function subscriptionDraftErrors(draft) {
  const name = draft.name.trim()
  return {
    name: name === '' ? 'Напишите название' : name.length > MAX_SUBSCRIPTION_NAME ? `Не длиннее ${MAX_SUBSCRIPTION_NAME} символов` : '',
    amount: newExpenseAmountError(draft.amount),
    day: dayError(draft.day),
  }
}

// Собирает подписку из проверенных полей формы; id — прежний при изменении
export function buildSubscription(draft, id) {
  return {
    id: id ?? globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name: draft.name.trim(),
    minor: wholeAmountToMinor(draft.amount),
    category: draft.category,
    day: Number(String(draft.day).trim()),
  }
}

// Заполняет форму полями подписки для изменения
export function subscriptionToDraft(item) {
  return { name: item.name, amount: formatForInput(item.minor), category: item.category, day: String(item.day) }
}

// Расставляет подписки по дню списания, при одном дне — по названию
export function sortSubscriptions(subscriptions) {
  return [...subscriptions].sort((a, b) => a.day - b.day || a.name.localeCompare(b.name, 'ru'))
}

// Складывает суммы всех подписок за месяц
export function monthlyTotal(subscriptions) {
  return subscriptions.reduce((sum, item) => sum + item.minor, 0)
}

// Возвращает ключ траты для сравнения: название без регистра и знаков плюс категория.
// Название только из знаков или эмодзи («🎬», «+++») сравнивается как есть, чтобы не совпасть с тратой без комментария
export function expenseKey(name, category) {
  const words = normalize(name).trim()
  return JSON.stringify([words || name.trim().toLocaleLowerCase('ru-RU'), category])
}

// Проверяет, есть ли уже точно такая подписка: то же название, сумма, категория и день; exceptId — подписка, которую меняют
export function isDuplicateSubscription(draft, subscriptions, exceptId = null) {
  const item = buildSubscription(draft, exceptId ?? '')
  const name = item.name.toLocaleLowerCase('ru-RU')
  return subscriptions.some((other) => other.id !== exceptId && other.name.toLocaleLowerCase('ru-RU') === name
    && other.minor === item.minor && other.category === item.category && other.day === item.day)
}

// Возвращает день списания в месяце: 31 в 30-дневном месяце — последний день
function chargeDay(day, month) {
  return Math.min(day, daysInMonth(month))
}

// Возвращает следующий день после даты год-месяц-день
function nextDay(date) {
  const next = new Date(`${date}T12:00:00`)
  next.setDate(next.getDate() + 1)
  return localDate(next)
}

// Находит подписки, уже записанные в месяце. Одна трата закрывает одну подписку:
// при двух подписках с одним названием и категорией первой по дню засчитывается первая трата, второй — вторая
function findRecorded(subscriptions, expenses, month) {
  const left = new Map()
  for (const expense of expenses) {
    if (expense.date.slice(0, 7) !== month) continue
    const key = expenseKey(expense.comment, expense.category)
    left.set(key, (left.get(key) ?? 0) + 1)
  }
  const recorded = new Set()
  for (const item of sortSubscriptions(subscriptions)) {
    const key = expenseKey(item.name, item.category)
    if ((left.get(key) ?? 0) > 0) {
      recorded.add(item.id)
      left.set(key, left.get(key) - 1)
    }
  }
  return recorded
}

// Находит подписки на завтра (напоминание) и уже наступившие, но не записанные в этом месяце (кнопка).
// Подписка с кнопкой не повторяется в «Завтра»: в последний день месяца хватает кнопки
export function findSubscriptionsDue(subscriptions, expenses, today) {
  const month = today.slice(0, 7)
  const day = Number(today.slice(8))
  const tomorrow = nextDay(today)
  const tomorrowMonth = tomorrow.slice(0, 7)
  const sorted = sortSubscriptions(subscriptions)
  const recordedNow = findRecorded(subscriptions, expenses, month)
  const recordedTomorrow = tomorrowMonth === month ? recordedNow : findRecorded(subscriptions, expenses, tomorrowMonth)
  const due = sorted.filter((item) => chargeDay(item.day, month) <= day && !recordedNow.has(item.id))
  const dueIds = new Set(due.map((item) => item.id))
  return {
    tomorrow: sorted.filter((item) => chargeDay(item.day, tomorrowMonth) === Number(tomorrow.slice(8)) && !recordedTomorrow.has(item.id) && !dueIds.has(item.id)),
    due,
  }
}
