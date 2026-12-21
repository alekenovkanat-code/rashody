import { CATEGORIES, categoryName } from './constants.js'

// Проверяет сохранённое название категории, включая прежние стандартные значения.
export function validCategory(name) {
  return typeof name === 'string' && name === name.trim() && name.length > 0 && name.length <= 50
}

// Объединяет категории без повторов по отображаемому названию.
export function mergeCategories(names) {
  return [...CATEGORIES, ...names].reduce((result, name) => {
    const normalized = categoryName(name).toLocaleLowerCase('ru-RU')
    return result.some((item) => categoryName(item).toLocaleLowerCase('ru-RU') === normalized)
      ? result : [...result, name]
  }, [])
}
