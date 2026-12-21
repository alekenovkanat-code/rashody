import { categoryName } from './constants.js'
import { extractDate } from './dateWords.js'
import { newExpenseAmountError, newExpenseCommentError } from './money.js'

const NUMBER = '-?(?:\\d{1,3}(?: \\d{3})+|\\d+)(?:[.,]\\d+)?'
const CURRENCY = '(?: ?(?:₸|тг|тенге))?'
const AMOUNT_AT_END = new RegExp(`(?:^| )(${NUMBER})${CURRENCY}$`, 'i')
const AMOUNT_AT_START = new RegExp(`^(${NUMBER})${CURRENCY}(?= )`, 'i')

// Частые слова; «Жилье» — внутреннее значение категории «Дом»
const WORDS = {
  Еда: ['кофе', 'чай', 'завтрак', 'обед', 'ужин', 'продукты', 'хлеб', 'молоко', 'кафе', 'ресторан', 'супермаркет'],
  Транспорт: ['такси', 'автобус', 'метро', 'проезд', 'бензин', 'заправка', 'парковка'],
  Жилье: ['аренда', 'коммуналка', 'квартплата', 'ремонт'],
}

// Приводит текст к словам в нижнем регистре, чтобы искать целые слова
export function normalize(text) {
  return ` ${text.toLocaleLowerCase('ru-RU').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `
}

// Делит строку «вчера кофе 1 200» на дату, комментарий и сумму и проверяет их
export function parseQuickEntry(value, today) {
  const { date, rest: text } = extractDate(value.trim().replace(/\s+/g, ' '), today)
  if (text === '') return { amount: '', comment: '', date, error: 'Напишите, на что и сколько потратили' }
  const match = text.match(AMOUNT_AT_END) ?? text.match(AMOUNT_AT_START)
  if (!match) return { amount: '', comment: text, date, error: 'Добавьте сумму, например: Кофе 1 200' }
  const amount = match[1]
  const comment = text.replace(match[0], '').trim()
  const dateError = date && date > today ? 'Дата не должна быть в будущем' : ''
  return { amount, comment, date, error: newExpenseAmountError(amount) || newExpenseCommentError(comment) || dateError }
}

// Подбирает категорию: по названию в тексте, по прошлой трате, по частым словам
export function suggestCategory(comment, expenses, categories) {
  const text = normalize(comment)
  if (text.trim() === '') return 'Другое'
  const named = categories
    .filter((category) => normalize(categoryName(category)).trim() !== '' && text.includes(normalize(categoryName(category))))
    .sort((first, second) => categoryName(second).length - categoryName(first).length)[0]
  if (named) return named
  // Новые записи хранятся первыми
  const previous = expenses.find((expense) => normalize(expense.comment) === text)
  if (previous) return previous.category
  return Object.keys(WORDS).find((category) => WORDS[category].some((word) => text.includes(` ${word} `))) ?? 'Другое'
}
