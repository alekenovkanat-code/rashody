import { formatNumber, formatTotal } from '../lib/money.js'

const TOP = 16
const BOTTOM = 128
// Высота рисунка: линия, подписи дней под ней
const HEIGHT = 156
const TEXT = { fill: 'var(--color-on-surface-variant)', fontSize: 'var(--text-caption)' }

// Сокращает сумму для подписи оси: 12 тыс., 1,5 млн
function formatAxisLabel(value) {
  const whole = value / 100n
  if (whole >= 1000000000000n) return `${formatNumber(Number(whole / 1000000000n) / 1000)} трлн`
  if (whole >= 1000000000n) return `${formatNumber(Number(whole / 1000000n) / 1000)} млрд`
  if (whole >= 1000000n) return `${formatNumber(Number(whole / 1000n) / 1000)} млн`
  if (whole >= 1000n) return `${formatNumber(Number(whole) / 1000)} тыс.`
  return formatNumber(Number(value) / 100)
}

// Рисует линию расходов по дням месяца
function ChartLines({ daily, max, peakDay, width, compact }) {
  const left = compact ? 80 : 88
  const right = width - 18
  const points = daily.map((value, index) => [
    left + (index * (right - left)) / (daily.length - 1),
    BOTTOM - (Number((value * 10000n) / max) / 10000) * (BOTTOM - TOP),
  ])
  const line = points.map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ')
  const [peakX, peakY] = points[peakDay - 1]

  return (
    <svg
      className="w-full h-auto block overflow-visible"
      viewBox={`0 0 ${width} ${HEIGHT}`}
      role="img"
      aria-labelledby="daily-svg-title daily-svg-description"
    >
      <title id="daily-svg-title">Расходы по дням месяца</title>
      <desc id="daily-svg-description">{daily.map((amount, index) => `${index + 1}: ${formatTotal(amount)}`).join('; ')}</desc>
      {[0, 1, 2, 3, 4].map((step) => {
        const y = TOP + ((BOTTOM - TOP) * step) / 4
        return (
          <g key={step}>
            <line x1={left} x2={right} y1={y} y2={y} stroke="var(--color-outline-variant)" strokeWidth="1" strokeDasharray="3 4" />
            <text x={left - 10} y={y + 4} textAnchor="end" {...TEXT}>{formatAxisLabel((max * BigInt(4 - step)) / 4n)}</text>
          </g>
        )
      })}
      <path d={`${line} L${right},${BOTTOM} L${left},${BOTTOM} Z`} fill="var(--color-chart-line)" fillOpacity="0.12" />
      <path d={line} fill="none" stroke="var(--color-chart-line)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {[1, 5, 10, 15, 20, 25, daily.length].map((day) => (
        <text key={day} x={points[day - 1][0]} y={HEIGHT - 6} textAnchor="middle" {...TEXT}>{day}</text>
      ))}
      <circle cx={peakX} cy={peakY} r="4" fill="var(--color-chart-line)" stroke="var(--color-surface-container)" strokeWidth="2" />
    </svg>
  )
}

export default ChartLines
