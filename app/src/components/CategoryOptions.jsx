import { CATEGORIES, categoryName } from '../lib/constants.js'

// Перечисляет категории для списка выбора
function CategoryOptions({ categories = CATEGORIES }) {
  return categories.map((category) => <option key={category} value={category}>{categoryName(category)}</option>)
}

export default CategoryOptions
