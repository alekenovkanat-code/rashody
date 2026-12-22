import { AXIS_WIDTH, formatAxisLabel, gridY, HEIGHT, STEPS } from '../lib/chart.js'

const TEXT = { fill: 'var(--color-on-surface-variant)', fontSize: 'var(--text-caption)' }

// Рисует неподвижную шкалу сумм слева от столбиков
function ChartAxis({ max }) {
  return (
    <svg className="block shrink-0" width={AXIS_WIDTH} height={HEIGHT} aria-hidden="true">
      {STEPS.map((step) => (
        <text key={step} x={AXIS_WIDTH - 8} y={gridY(step) + 4} textAnchor="end" {...TEXT}>
          {formatAxisLabel((max * BigInt(4 - step)) / 4n)}
        </text>
      ))}
    </svg>
  )
}

export default ChartAxis
