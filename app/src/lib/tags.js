export const MAX_TAG = 30

// # в начале текста или после знака, который не буква и не цифра; затем буквы, цифры, дефис и подчёркивание
const TAG_PATTERN = /(^|[^\p{L}\p{N}_#-])#([\p{L}\p{N}_-]+)/gu
const HAS_LETTER = /[\p{L}\p{N}]/u

// Приводит метку к общему виду: маленькие буквы, не длиннее 30 знаков
function normalizeTag(word) {
  return [...word.toLocaleLowerCase('ru-RU')].slice(0, MAX_TAG).join('')
}

// Делит комментарий на кусочки текста и метки, чтобы метки можно было выделить
export function splitComment(comment) {
  const parts = []
  let last = 0
  for (const match of comment.matchAll(TAG_PATTERN)) {
    if (!HAS_LETTER.test(match[2])) continue
    const start = match.index + match[1].length
    if (start > last) parts.push({ text: comment.slice(last, start) })
    parts.push({ text: `#${match[2]}`, tag: normalizeTag(match[2]) })
    last = start + match[2].length + 1
  }
  if (last < comment.length) parts.push({ text: comment.slice(last) })
  return parts
}

// Находит метки в комментарии без повторов
export function getTags(comment) {
  return [...new Set(splitComment(comment).filter((part) => part.tag).map((part) => part.tag))]
}

// Проверяет, есть ли у траты метка
export function hasTag(expense, tag) {
  return getTags(expense.comment).includes(tag)
}

// Сравнивает две суммы по убыванию
function compareAmounts(a, b) {
  if (a.amount === b.amount) return a.tag.localeCompare(b.tag, 'ru')
  return a.amount > b.amount ? -1 : 1
}

// Собирает метки трат: сколько трат и на какую сумму, большие суммы сверху
export function summarizeTags(expenses) {
  const tags = new Set(expenses.flatMap((expense) => getTags(expense.comment)))
  return [...tags]
    .map((tag) => {
      const tagged = expenses.filter((expense) => hasTag(expense, tag))
      return { tag, count: tagged.length, amount: tagged.reduce((sum, expense) => sum + BigInt(expense.minor), 0n) }
    })
    .sort(compareAmounts)
}

// Возвращает «1 трата», «3 траты» или «5 трат»
export function formatSpendCount(count) {
  const lastTwo = count % 100
  const last = count % 10
  if (lastTwo >= 11 && lastTwo <= 14) return `${count} трат`
  if (last === 1) return `${count} трата`
  if (last >= 2 && last <= 4) return `${count} траты`
  return `${count} трат`
}
