// Суммы хранятся в тиынах: 5 000 ₸ — это 500000. Итоги считаются в BigInt без потери точности.
const money = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 })
const amountPattern = /^(?:\d+|\d{1,3}(?:[   ]\d{3})+)(?:[.,]\d{1,2})?$/

// Форматирует обычное число по-русски
export function formatNumber(value) {
  return money.format(value)
}

// Форматирует сумму в тиынах с пробелами между тысячами и знаком тенге
export function formatTotal(total) {
  const minor = BigInt(total)
  const whole = money.format(minor / 100n).replace(/[  ]/g, ' ')
  const fraction = Number(minor % 100n)
  return `${whole}${fraction ? `,${String(fraction).padStart(2, '0')}` : ''} ₸`
}

// Готовит сумму для поля ввода, без знака тенге
export function formatForInput(minor) {
  return formatTotal(minor).replace(/ ₸$/, '')
}

// Убирает пробелы между тысячами
function removeSpaces(value) {
  return value.replace(/[   ]/g, '')
}

// Преобразует корректную сумму в тиыны, для неверной возвращает null
export function parseAmount(value) {
  const trimmed = value.trim()
  if (!amountPattern.test(trimmed)) return null
  const [whole, fraction = ''] = removeSpaces(trimmed).split(/[.,]/)
  const minor = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'))
  return minor > 0n && minor <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(minor) : null
}

// Возвращает подсказку для неверной суммы лимита или изменяемой траты
export function amountError(value) {
  const trimmed = value.trim()
  if (trimmed === '') return 'Введите сумму'
  if (!/^-?(?:\d+|\d{1,3}(?:[   ]\d{3})+)(?:[.,]\d+)?$/.test(trimmed)) return 'Введите число, например 5 000 или 1 250,50'
  const normalized = removeSpaces(trimmed)
  if (normalized.startsWith('-') || !/[1-9]/.test(normalized)) return 'Сумма должна быть больше нуля'
  const [, fraction = ''] = normalized.split(/[.,]/)
  if (fraction.length > 2) return 'Не больше двух знаков после запятой или точки'
  if (parseAmount(value) === null) return 'Сумма слишком большая. Максимум 90 071 992 547 409,91 ₸'
  return ''
}

// Возвращает подсказку для суммы в целых тенге не больше указанного предела
function wholeAmountError(value, maxTenge) {
  const trimmed = value.trim()
  if (trimmed === '') return 'Введите сумму'
  if (!/^-?(?:\d+|\d{1,3}(?:[   ]\d{3})+)$/.test(trimmed)) return 'Введите сумму в целых тенге, например 5 000'
  const amount = Number(removeSpaces(trimmed))
  if (Number.isNaN(amount)) return 'Введите сумму в целых тенге, например 5 000'
  if (amount <= 0) return 'Сумма должна быть больше нуля'
  if (amount > maxTenge) return `Сумма не должна превышать ${formatTotal(BigInt(maxTenge) * 100n)}`
  return ''
}

// Возвращает подсказку для суммы новой траты в целых тенге
export function newExpenseAmountError(value) {
  return wholeAmountError(value, 10000000)
}

// Возвращает подсказку для суммы цели копилки в целых тенге
export function goalAmountError(value) {
  return wholeAmountError(value, 1000000000)
}

// Переводит проверенную сумму в целых тенге в тиыны
export function wholeAmountToMinor(value) {
  return Number(removeSpaces(value.trim())) * 100
}

// Возвращает подсказку для слишком длинного комментария новой траты
export function newExpenseCommentError(value) {
  return value.trim().length > 200 ? 'Комментарий не должен быть длиннее 200 символов' : ''
}
