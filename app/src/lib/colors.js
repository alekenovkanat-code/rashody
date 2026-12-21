import { CATEGORIES } from './constants.js'

const COLORS = {
  Еда: 'var(--color-block-food)',
  Транспорт: 'var(--color-block-transport)',
  Жилье: 'var(--color-block-home)',
  Другое: 'var(--color-block-other)',
}

// Сначала свои категории получают новые цвета, затем цвета повторяются
const CUSTOM_COLORS = [
  'var(--color-block-lilac)',
  'var(--color-block-green)',
  'var(--color-block-sand)',
  'var(--color-block-teal)',
  ...Object.values(COLORS),
]

// Возвращает цвет категории по её месту в общем списке
export function getCategoryColor(category, categories) {
  if (Object.hasOwn(COLORS, category)) return COLORS[category]
  const index = categories.filter((item) => !CATEGORIES.includes(item)).indexOf(category)
  return CUSTOM_COLORS[Math.max(index, 0) % CUSTOM_COLORS.length]
}
