import { getShare } from '../lib/blocks.js'
import { formatDayMonth, formatMonthIn } from '../lib/dates.js'
import { compareToPrevious, getDailyAllowance, getWeekPace } from '../lib/insights.js'
import { formatTotal } from '../lib/money.js'

// Возвращает среднюю трату с округлением до тиына
function getAverage(total, count) {
  return formatTotal((total + BigInt(Math.floor(count / 2))) / BigInt(count))
}

// Возвращает фразу о сравнении с прошлым месяцем
function getComparisonText({ difference, date }) {
  if (difference === 0n) return `Столько же, сколько к ${formatDayMonth(date)}`
  const isMore = difference > 0n
  return `На ${formatTotal(isMore ? difference : -difference)} ${isMore ? 'больше' : 'меньше'}, чем к ${formatDayMonth(date)}`
}

// Показывает сумму месяца и полосу бюджета
function MonthIndicators({ month, today, expenses, summary, budgetReadable }) {
  const { total, balance, budgetTotal, limitCount } = summary
  const count = summary.monthExpenses.length
  const hasBudget = budgetReadable && limitCount > 0
  const isOverrun = balance < 0n
  const isCurrent = month === today.slice(0, 7)
  const comparison = isCurrent ? compareToPrevious(expenses, today) : null
  const week = isCurrent ? getWeekPace(expenses, today) : null
  const allowance = isCurrent && hasBudget ? getDailyAllowance(balance, today) : null
  const spentShare = Math.min(getShare(total, budgetTotal), 100)

  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 sm:gap-y-6 mb-4 sm:mb-6" role="group" aria-label="Показатели месяца">
      <section className="min-w-0" aria-labelledby="month-title">
        <h2 id="month-title" className="m-0 text-title-small font-semibold">{`Потрачено в ${formatMonthIn(month)}`}</h2>
        <p id="total" className="my-2 text-total leading-none font-extrabold tracking-[-0.04em] tabular-nums [overflow-wrap:anywhere]" aria-live="polite">
          {formatTotal(total)}
        </p>
        <p className="m-0 text-body text-on-surface-variant [overflow-wrap:anywhere] tabular-nums">
          Записей: <span id="dashboard-count">{count}</span>
          {count ? <span id="dashboard-average">{`, средняя трата ${getAverage(total, count)}`}</span> : null}
        </p>
        {comparison ? <p id="month-comparison" className="mt-1 mb-0 text-body font-semibold [overflow-wrap:anywhere] tabular-nums">{getComparisonText(comparison)}</p> : null}
        {week ? (
          <p id="week-pace" className={`mt-1 mb-0 text-body [overflow-wrap:anywhere] tabular-nums ${week.isOver ? 'text-error font-semibold' : 'text-on-surface-variant'}`}>
            {`На этой неделе ${formatTotal(week.current)} — обычно ${formatTotal(week.usual)} к ${week.dayTo}${week.isOver ? ' · больше обычного' : ''}`}
          </p>
        ) : null}
      </section>
      <section className="min-w-0 w-full sm:w-96" aria-label="Бюджет">
        {hasBudget ? (
          <>
            <p className="m-0 mb-2 flex flex-wrap justify-between gap-x-4 text-title-small font-semibold tabular-nums">
              <span id="dashboard-balance" className={`min-w-0 [overflow-wrap:anywhere] ${isOverrun ? 'text-error' : ''}`}>
                {`${isOverrun ? 'Перерасход' : 'Осталось'} ${formatTotal(isOverrun ? -balance : balance)}`}
              </span>
              <span id="dashboard-budget" className="min-w-0 [overflow-wrap:anywhere]">{`${isOverrun ? 'при бюджете' : 'из'} ${formatTotal(budgetTotal)}`}</span>
            </p>
            <div className="h-6 rounded-full overflow-hidden bg-surface-container-high" aria-hidden="true">
              <div
                id="budget-bar"
                className={`h-full w-[var(--share)] rounded-full ${isOverrun ? 'bg-error' : 'bg-on-surface'}`}
                style={{ '--share': `${spentShare}%` }}
              />
            </div>
            {allowance ? (
              <p id="daily-allowance" className="mt-2 mb-0 text-body [overflow-wrap:anywhere]">
                Можно тратить <strong className="text-title font-bold tabular-nums">{formatTotal(allowance.minor)}</strong> в день
              </p>
            ) : null}
            <p id="dashboard-limits" className="mt-2 mb-0 text-body text-on-surface-variant">{`Лимитов задано: ${limitCount} из ${summary.categories.length}`}</p>
          </>
        ) : (
          <p id="dashboard-balance-note" className="m-0 text-body text-on-surface-variant">
            {budgetReadable ? 'Бюджет на месяц не задан. ' : 'Бюджет недоступен: проверьте хранилище браузера.'}
            {budgetReadable ? (
              <a href="#budget-section" className="min-h-11 inline-flex items-center text-secondary font-semibold underline underline-offset-4 rounded-sm focus-visible:outline-2 focus-visible:outline-secondary">Задать лимиты</a>
            ) : null}
          </p>
        )}
      </section>
    </div>
  )
}

export default MonthIndicators
