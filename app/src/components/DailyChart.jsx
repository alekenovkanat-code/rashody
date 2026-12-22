import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { formatTotal } from '../lib/money.js'
import ChartLines from './ChartLines.jsx'

const COMPACT_QUERY = '(max-width: 520px)'

// Показывает график расходов по дням и пояснение к нему
function DailyChart({ daily, count, hidden }) {
  const container = useRef(null)
  const [width, setWidth] = useState(0)
  const [compact, setCompact] = useState(() => window.matchMedia(COMPACT_QUERY).matches)

  // График рисуется по ширине карточки, чтобы подписи не уменьшались
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.target.clientWidth))
    const query = window.matchMedia(COMPACT_QUERY)
    // Запоминает, узкий ли экран
    function handleQueryChange() {
      setCompact(query.matches)
    }
    observer.observe(container.current)
    query.addEventListener('change', handleQueryChange)
    return () => {
      observer.disconnect()
      query.removeEventListener('change', handleQueryChange)
    }
  }, [])

  // Сразу берёт настоящую ширину, когда раздел открывается
  useLayoutEffect(() => {
    if (container.current.clientWidth) setWidth(container.current.clientWidth)
  }, [hidden])

  const max = daily.reduce((a, b) => (a > b ? a : b), 0n)
  const peakDay = daily.indexOf(max) + 1
  const activeDays = daily.filter((amount) => amount > 0n).length

  return (
    <>
      <div id="daily-chart" ref={container}>
        {count ? (
          <ChartLines daily={daily} max={max} peakDay={peakDay} width={width || (compact ? 340 : 640)} compact={compact} />
        ) : (
          <div className="min-h-32 grid place-items-center bg-surface-container-high text-on-surface-variant text-body text-center p-4 rounded-lg">
            За этот месяц пока нет расходов
          </div>
        )}
      </div>
      <p id="daily-description" className="text-on-surface-variant text-label mt-2 mb-0">
        {count
          ? `Максимум за день: ${formatTotal(max)} · ${peakDay} число. Дней с тратами: ${activeDays}.`
          : 'Добавьте трату, чтобы увидеть динамику.'}
      </p>
    </>
  )
}

export default DailyChart
