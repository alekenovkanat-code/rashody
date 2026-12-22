import { getCategoryColor } from './colors.js'

const MAX_BLOCKS = 6

// Возвращает долю суммы в процентах с одним знаком после запятой
export function getShare(amount, total) {
  return total > 0n ? Number((amount * 1000n) / total) / 10 : 0
}

// Сравнивает две категории по убыванию суммы
function compareAmounts(first, second) {
  if (first.amount === second.amount) return 0
  return first.amount > second.amount ? -1 : 1
}

// Готовит не больше шести блоков: крупные категории и «Остальные» с category, равным null
export function buildBlocks(categories, total) {
  const names = categories.map((item) => item.category)
  const spent = categories.filter(({ amount }) => amount > 0n).sort(compareAmounts)
  const shown = spent.length > MAX_BLOCKS ? spent.slice(0, MAX_BLOCKS - 1) : spent
  const blocks = shown.map(({ category, amount }) => ({
    category, amount, share: getShare(amount, total), color: getCategoryColor(category, names),
  }))
  if (shown.length === spent.length) return blocks
  const rest = spent.slice(shown.length).reduce((sum, { amount }) => sum + amount, 0n)
  return [...blocks, { category: null, amount: rest, share: getShare(rest, total), color: 'var(--color-block-rest)' }]
}

