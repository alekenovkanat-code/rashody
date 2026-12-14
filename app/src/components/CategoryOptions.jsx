import { CATEGORIES, categoryName } from '../lib/constants.js'

// Перечисляет категории для списка выбора
function CategoryOptions() {
  return CATEGORIES.map((category) => <option key={category} value={category}>{categoryName(category)}</option>)
}

export default CategoryOptions
