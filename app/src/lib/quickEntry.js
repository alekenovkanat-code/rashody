import { categoryName } from './constants.js'
import { extractDate } from './dateWords.js'
import { formatDate } from './dates.js'
import { formatNumber, newExpenseAmountError, newExpenseCommentError, parseAmount } from './money.js'

const NUMBER = '-?(?:\\d{1,3}(?: \\d{3})+|\\d+)(?:[.,]\\d+)?'
const CURRENCY = '(?: ?(?:₸|тг|тенге))?'
const AMOUNT_AT_END = new RegExp(`(?:^| )(${NUMBER})${CURRENCY}$`, 'i')
const AMOUNT_AT_START = new RegExp(`^(${NUMBER})${CURRENCY}(?= )`, 'i')
// Отдельное число где угодно в строке: не часть слова вроде 5w40, может стоять перед знаком препинания
const AMOUNT_ANYWHERE = new RegExp(`(?<=^|[\\s(:])(${NUMBER})${CURRENCY}(?=$|[\\s!?.,;:)])`, 'gi')
// Числа меньше 100 рядом с суммой считаются количеством или моделью: «2 кофе 1200», «iphone 15 400000»
const SMALL_NUMBER = 100
// Слово-метка: # и хотя бы одна буква или цифра
const TAG_WORD = /^#[\p{L}\p{N}_-]*[\p{L}\p{N}][\p{L}\p{N}_-]*$/u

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

// Отделяет метки в конце строки: «кофе 1200 #алматы» → «кофе 1200» и «#алматы»
function splitTrailingTags(text) {
  const words = text.split(' ')
  let end = words.length
  while (end > 1 && TAG_WORD.test(words[end - 1])) end -= 1
  return { text: words.slice(0, end).join(' '), tags: words.slice(end).join(' ') }
}

// Находит все отдельные числа в тексте
function findNumbers(text) {
  return [...text.matchAll(AMOUNT_ANYWHERE)].map((match) => ({ found: match[0], amount: match[1], index: match.index }))
}

// Проверяет, похоже ли число на сумму, а не на количество
function isLargeNumber(amount) {
  const value = parseAmount(amount)
  return value === null || value >= SMALL_NUMBER * 100 || value <= -SMALL_NUMBER * 100
}

// Выбирает сумму: в конце или в начале строки, иначе единственное число; conflict — несколько сумм
function pickAmount(text) {
  const numbers = findNumbers(text)
  const large = numbers.filter((number) => isLargeNumber(number.amount))
  const edgeMatch = text.match(AMOUNT_AT_END) ?? text.match(AMOUNT_AT_START)
  const edge = edgeMatch && { found: edgeMatch[0], amount: edgeMatch[1] }
  // Число с краю — сумма, если других похожих на сумму чисел нет
  if (edge && isLargeNumber(edge.amount)) {
    const others = large.filter((number) => number.amount !== edge.amount)
    return others.length ? { conflict: [...others.map((number) => number.amount), edge.amount] } : edge
  }
  // Маленькое число с краю — количество, если в тексте есть одно большое: «2 кофе 1200 с собой»
  if (large.length === 1) return large[0]
  if (large.length > 1) return { conflict: large.map((number) => number.amount) }
  if (edge) return edge
  return numbers.length === 1 ? numbers[0] : null
}

// Убирает сумму из текста и лишние пробелы перед знаками препинания
function removeAmount(text, found) {
  return text.replace(found, ' ').replace(/ +/g, ' ').replace(/ ([!?.,;:)])/g, '$1').replace(/\( /g, '(').trim()
}

// Записывает сумму для подсказки: 1 200
function showAmount(amount) {
  const value = parseAmount(amount)
  return value === null ? amount : formatNumber(value / 100)
}

// Делит строку «вчера кофе 1 200 #алматы» на дату, комментарий и сумму и проверяет их
export function parseQuickEntry(value, today) {
  const { date, rest } = extractDate(value.trim().replace(/\s+/g, ' '), today)
  if (rest === '') return { amount: '', comment: '', date, error: 'Напишите, на что и сколько потратили' }
  const { text, tags } = splitTrailingTags(rest)
  const picked = pickAmount(text)
  if (picked?.conflict) {
    const list = picked.conflict.map(showAmount)
    return { amount: '', comment: rest, date, error: `Нашли несколько сумм: ${list.slice(0, -1).join(', ')} и ${list.at(-1)}. Оставьте одну` }
  }
  if (!picked) {
    const error = date
      ? `Дату ${formatDate(date)} поняли. Добавьте сумму, например: ${rest} 5 000`
      : 'Добавьте сумму, например: Кофе 1 200'
    return { amount: '', comment: rest, date, error }
  }
  const amount = picked.amount
  const comment = `${removeAmount(text, picked.found)} ${tags}`.trim()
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
