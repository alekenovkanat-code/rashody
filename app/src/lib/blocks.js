import { CATEGORIES } from './constants.js'

const MAX_BLOCKS = 6
const COLORS = {
  Еда: 'var(--color-block-food)',
  Транспорт: 'var(--color-block-transport)',
  Жилье: 'var(--color-block-home)',
  Другое: 'var(--color-block-other)',
}
const PALETTE = Object.values(COLORS)

// Возвращает долю суммы в процентах с одним знаком после запятой
export function getShare(amount, total) {
  return total > 0n ? Number((amount * 1000n) / total) / 10 : 0
}

// Возвращает цвет категории; свои категории берут цвета того же набора по очереди
function getColor(category, categories) {
  if (Object.hasOwn(COLORS, category)) return COLORS[category]
  const custom = categories.map((item) => item.category).filter((item) => !CATEGORIES.includes(item))
  return PALETTE[custom.indexOf(category) % PALETTE.length]
}

// Сравнивает две категории по убыванию суммы
function compareAmounts(first, second) {
  if (first.amount === second.amount) return 0
  return first.amount > second.amount ? -1 : 1
}

// Готовит не больше шести блоков: крупные категории и «Остальные» с category, равным null
export function buildBlocks(categories, total) {
  const spent = categories.filter(({ amount }) => amount > 0n).sort(compareAmounts)
  const shown = spent.length > MAX_BLOCKS ? spent.slice(0, MAX_BLOCKS - 1) : spent
  const blocks = shown.map(({ category, amount }) => ({
    category, amount, share: getShare(amount, total), color: getColor(category, categories),
  }))
  if (shown.length === spent.length) return blocks
  const rest = spent.slice(shown.length).reduce((sum, { amount }) => sum + amount, 0n)
  return [...blocks, { category: null, amount: rest, share: getShare(rest, total), color: 'var(--color-block-rest)' }]
}

// Складывает доли блоков; ноль заменяет малым числом, чтобы блок не исчез
export function sumShares(blocks) {
  return blocks.reduce((sum, { share }) => sum + Math.max(share, 0.1), 0)
}

// Делит блоки на две части, как можно ближе к равным
export function splitBlocks(blocks) {
  const half = sumShares(blocks) / 2
  let best = 1
  for (let index = 2; index < blocks.length; index += 1) {
    if (Math.abs(sumShares(blocks.slice(0, index)) - half) < Math.abs(sumShares(blocks.slice(0, best)) - half)) best = index
  }
  return [blocks.slice(0, best), blocks.slice(best)]
}
