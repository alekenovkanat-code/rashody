const NAME_PATTERN = /^\p{L}[\p{L}\p{M}]*(?:[ '’-]+\p{L}[\p{L}\p{M}]*)*$/u
const EMAIL_PATTERN = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*$/

// Проверяет имя: буквы, пробел, дефис и апостроф
function getNameError(value) {
  if (value.length > 100) return 'Имя не должно быть длиннее 100 символов'
  if (value !== '' && !NAME_PATTERN.test(value)) return 'Введите имя буквами: допустимы пробел, дефис и апостроф'
  return ''
}

// Проверяет латинский адрес почты
function getContactError(value) {
  if (value.length > 254) return 'E-mail не должен быть длиннее 254 символов'
  if (value !== '' && !EMAIL_PATTERN.test(value)) return 'Введите e-mail латиницей с @, например user@example.com'
  return ''
}

// Проверяет символы номера телефона
function getPhoneError(value) {
  if (value.length > 32) return 'Номер не должен быть длиннее 32 символов'
  if (value !== '' && (!/^\+?[0-9 ()-]+$/.test(value) || !/[0-9]/.test(value))) {
    return 'Введите номер цифрами: допустимы + в начале, пробелы, скобки и дефис'
  }
  return ''
}

// Проверяет обязательное сообщение и его длину
function getMessageError(value) {
  if (value === '') return 'Введите сообщение'
  if (value.length > 2000) return 'Сообщение не должно быть длиннее 2 000 символов'
  return ''
}

const CHECKS = { name: getNameError, contact: getContactError, phone: getPhoneError, message: getMessageError }

// Возвращает подсказку для поля обратной связи или пустую строку
export function getFeedbackError(field, value) {
  return CHECKS[field](value.trim())
}
