import { formatTotal } from '../lib/money.js'
import { BAR_WIDTH, barHeight, BOTTOM, DAY_WIDTH, gridY, HEIGHT, STEPS } from '../lib/chart.js'

const TEXT = { fill: 'var(--color-on-surface-variant)', fontSize: 'var(--text-caption)' }

// Рисует столбик на каждый день месяца с числом под ним; сегодняшнее число жирное
function ChartBars({ daily, max, today }) {
  const width = daily.length * DAY_WIDTH
  return (
    <svg className="block" width={width} height={HEIGHT} role="img" aria-labelledby="daily-svg-title daily-svg-description">
      <title id="daily-svg-title">Расходы по дням месяца</title>
      <desc id="daily-svg-description">{daily.map((amount, index) => `${index + 1}: ${formatTotal(amount)}`).join('; ')}</desc>
      {STEPS.map((step) => (
        <line key={step} x1="0" x2={width} y1={gridY(step)} y2={gridY(step)} stroke="var(--color-outline-variant)" strokeWidth="1" strokeDasharray="3 4" />
      ))}
      {daily.map((amount, index) => {
        const day = index + 1
        const height = barHeight(amount, max)
        const x = index * DAY_WIDTH + (DAY_WIDTH - BAR_WIDTH) / 2
        const isToday = day === today
        return (
          <g key={day}>
            {height > 0 ? <rect x={x} y={BOTTOM - height} width={BAR_WIDTH} height={height} rx="4" fill="var(--color-chart-line)" /> : null}
            <text
              x={x + BAR_WIDTH / 2}
              y={HEIGHT - 6}
              textAnchor="middle"
              {...TEXT}
              fill={isToday ? 'var(--color-on-surface)' : TEXT.fill}
              fontWeight={isToday ? 700 : 400}
            >
              {day}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export default ChartBars
