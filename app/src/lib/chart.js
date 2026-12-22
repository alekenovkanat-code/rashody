import { formatNumber } from './money.js'

// Размеры графика «Расходы по дням»: верх и низ столбиков, высота рисунка с числами дней
export const TOP = 16
export const BOTTOM = 128
export const HEIGHT = 156
// Ширина одного дня: столбик 40 px и промежуток 8 px
export const DAY_WIDTH = 48
export const BAR_WIDTH = 40
// Ширина неподвижной шкалы сумм слева
export const AXIS_WIDTH = 72
// Пять линий сетки: от максимума до нуля
export const STEPS = [0, 1, 2, 3, 4]
// Столбик дня с тратами не ниже 4 px, чтобы маленькая сумма не сливалась с нулём
const MIN_BAR = 4

// Возвращает высоту линии сетки по номеру шага сверху вниз
export function gridY(step) {
  return TOP + ((BOTTOM - TOP) * step) / 4
}

// Возвращает высоту столбика в пикселях по сумме дня
export function barHeight(amount, max) {
  if (amount === 0n) return 0
  return Math.max(MIN_BAR, (Number((amount * 10000n) / max) / 10000) * (BOTTOM - TOP))
}

// Сокращает сумму для подписи оси: 12 тыс., 1,5 млн
export function formatAxisLabel(value) {
  const whole = value / 100n
  if (whole >= 1000000000000n) return `${formatNumber(Number(whole / 1000000000n) / 1000)} трлн`
  if (whole >= 1000000000n) return `${formatNumber(Number(whole / 1000000n) / 1000)} млрд`
  if (whole >= 1000000n) return `${formatNumber(Number(whole / 1000n) / 1000)} млн`
  if (whole >= 1000n) return `${formatNumber(Number(whole) / 1000)} тыс.`
  return formatNumber(Number(value) / 100)
}
