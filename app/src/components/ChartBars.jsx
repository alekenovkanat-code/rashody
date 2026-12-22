import { formatTotal } from '../lib/money.js'
import { BAR_WIDTH, barHeight, BOTTOM, DAY_WIDTH, formatChartDay, gridY, HEIGHT, STEPS } from '../lib/chart.js'

const TEXT = { fill: 'var(--color-on-surface-variant)', fontSize: 'var(--text-caption)' }
const DAY_BUTTON = [
  'absolute top-0 h-full p-0 bg-transparent border-0 rounded-sm cursor-pointer scroll-mx-4 hover:outline-1 hover:outline-solid',
  'hover:outline-outline-variant focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-secondary',
  'focus-visible:-outline-offset-2',
].join(' ')

// Возвращает, как прижать подпись суммы: у первого дня к левому краю, у последнего — к правому
function labelAnchor(index, length) {
  if (index === 0) return ['start', index * DAY_WIDTH + 2]
  if (index === length - 1) return ['end', (index + 1) * DAY_WIDTH - 2]
  return ['middle', index * DAY_WIDTH + DAY_WIDTH / 2]
}

// Рисует столбик на каждый день месяца; день — кнопка, выбранный столбик выделен и подписан суммой
function ChartBars({ daily, max, month, today, selected, focusDay, onSelect, onMove }) {
  const width = daily.length * DAY_WIDTH

  // Стрелки влево и вправо выбирают соседний день
  function handleKeyDown(event, day) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      onMove(day + (event.key === 'ArrowLeft' ? -1 : 1))
    }
  }

  return (
    <div className="relative" style={{ width }} role="group" aria-label="Расходы по дням месяца">
      <svg className="block" width={width} height={HEIGHT} aria-hidden="true">
        {STEPS.map((step) => (
          <line key={step} x1="0" x2={width} y1={gridY(step)} y2={gridY(step)} stroke="var(--color-outline-variant)" strokeWidth="1" strokeDasharray="3 4" />
        ))}
        {daily.map((amount, index) => {
          const day = index + 1
          const height = barHeight(amount, max)
          const x = index * DAY_WIDTH + (DAY_WIDTH - BAR_WIDTH) / 2
          const isToday = day === today
          const isSelected = day === selected
          const [anchor, labelX] = labelAnchor(index, daily.length)
          return (
            <g key={day}>
              {height > 0 ? (
                <rect x={x} y={BOTTOM - height} width={BAR_WIDTH} height={height} rx="4" fill={isSelected ? 'var(--color-on-surface)' : 'var(--color-chart-line)'} />
              ) : null}
              {isSelected ? (
                <text id="daily-selected-amount" x={labelX} y={BOTTOM - height - 6} textAnchor={anchor} {...TEXT} fill="var(--color-on-surface)" fontWeight="700">
                  {formatTotal(amount)}
                </text>
              ) : null}
              <text
                x={x + BAR_WIDTH / 2}
                y={HEIGHT - 6}
                textAnchor="middle"
                {...TEXT}
                fill={isToday || isSelected ? 'var(--color-on-surface)' : TEXT.fill}
                fontWeight={isToday || isSelected ? 700 : 400}
              >
                {day}
              </text>
            </g>
          )
        })}
      </svg>
      {daily.map((amount, index) => {
        const day = index + 1
        return (
          <button
            key={day}
            id={`daily-day-${day}`}
            type="button"
            tabIndex={day === focusDay ? 0 : -1}
            aria-pressed={day === selected}
            aria-label={`${formatChartDay(month, day)}: ${formatTotal(amount)}`}
            onClick={() => onSelect(day)}
            onKeyDown={(event) => handleKeyDown(event, day)}
            className={DAY_BUTTON}
            style={{ left: index * DAY_WIDTH, width: DAY_WIDTH }}
          />
        )
      })}
    </div>
  )
}

export default ChartBars
