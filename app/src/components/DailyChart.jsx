import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BUTTON_SECONDARY } from '../lib/classes.js'
import { DAY_WIDTH } from '../lib/chart.js'
import { formatTotal } from '../lib/money.js'
import ChartAxis from './ChartAxis.jsx'
import ChartBars from './ChartBars.jsx'

// Сколько дней сдвигают кнопки «←» и «→»
const WEEK = 7

// Возвращает день, который должен быть виден при открытии: сегодня в текущем месяце, иначе последний день с тратами
function getStartDay(daily, month, today) {
  if (month === today.slice(0, 7)) return Number(today.slice(8, 10))
  const last = daily.findLastIndex((amount) => amount > 0n)
  return last === -1 ? daily.length : last + 1
}

// Показывает график расходов по дням: столбики листаются вбок, шкала сумм стоит на месте
function DailyChart({ daily, count, hidden, month, today }) {
  const scroller = useRef(null)
  const [edges, setEdges] = useState({ start: true, end: true })
  const max = daily.reduce((a, b) => (a > b ? a : b), 0n)
  const peakDay = daily.indexOf(max) + 1
  const activeDays = daily.filter((amount) => amount > 0n).length
  const todayDay = month === today.slice(0, 7) ? Number(today.slice(8, 10)) : 0
  const startDay = getStartDay(daily, month, today)

  // Запоминает, упёрлась ли полоса в начало или конец месяца, чтобы выключить кнопку у края
  const updateEdges = useCallback(() => {
    const element = scroller.current
    if (!element || !element.clientWidth) return
    const start = element.scrollLeft <= 1
    const end = element.scrollLeft + element.clientWidth >= element.scrollWidth - 1
    setEdges((current) => (current.start === start && current.end === end ? current : { start, end }))
  }, [])

  // При открытии месяца или раздела прокручивает полосу так, чтобы нужный день был виден справа
  useLayoutEffect(() => {
    const element = scroller.current
    if (hidden || !element || !element.clientWidth) return
    element.scrollLeft = Math.max(0, startDay * DAY_WIDTH - element.clientWidth + DAY_WIDTH / 2)
    updateEdges()
  }, [hidden, month, count, startDay, updateEdges])

  // Проверяет края при смене ширины окна
  useEffect(() => {
    const element = scroller.current
    if (!element) return undefined
    const observer = new ResizeObserver(updateEdges)
    observer.observe(element)
    return () => observer.disconnect()
  }, [count, updateEdges])

  // Сдвигает полосу на неделю назад или вперёд
  function moveWeek(direction) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    scroller.current.scrollBy({ left: direction * WEEK * DAY_WIDTH, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <>
      <div className="flex justify-between items-start gap-4 mb-2">
        <div className="min-w-0">
          <h2 id="daily-title" className="mt-0 mb-1 text-title-small font-semibold">Расходы по дням</h2>
          <p className="text-on-surface-variant text-label m-0">Листайте вбок, чтобы увидеть каждый день</p>
        </div>
        {count ? (
          <div className="flex shrink-0 gap-2">
            <button id="daily-prev" type="button" aria-label="Неделя назад" disabled={edges.start} onClick={() => moveWeek(-1)} className={`${BUTTON_SECONDARY} text-body`}>←</button>
            <button id="daily-next" type="button" aria-label="Неделя вперёд" disabled={edges.end} onClick={() => moveWeek(1)} className={`${BUTTON_SECONDARY} text-body`}>→</button>
          </div>
        ) : null}
      </div>
      <div id="daily-chart" className="flex min-w-0">
        {count ? (
          <>
            <ChartAxis max={max} />
            <div
              ref={scroller}
              tabIndex={0}
              aria-label="Дни месяца, листаются вбок"
              onScroll={updateEdges}
              className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain rounded-sm [scrollbar-width:thin] [scrollbar-color:var(--color-outline)_transparent] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-secondary focus-visible:outline-offset-2"
            >
              <ChartBars daily={daily} max={max} today={todayDay} />
            </div>
          </>
        ) : (
          <div className="flex-1 min-h-32 grid place-items-center bg-surface-container-high text-on-surface-variant text-body text-center p-4 rounded-lg">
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
