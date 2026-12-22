import { normalize } from './quickEntry.js'

// Проверяет, есть ли в названии слова или числа, а не только знаки и эмодзи
export function hasWords(name) {
  return normalize(name).trim() !== ''
}

// Возвращает ключ траты для сравнения: название без регистра и знаков плюс категория.
// Название только из знаков или эмодзи («🎬», «+++») сравнивается как есть, чтобы не совпасть с тратой без комментария
export function expenseKey(name, category) {
  const words = normalize(name).trim()
  return JSON.stringify([words || name.trim().toLocaleLowerCase('ru-RU'), category])
}
