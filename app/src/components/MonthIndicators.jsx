import { formatTotal } from '../lib/money.js'

const CARD_CLASS = 'min-w-0 py-4'
const VALUE_CLASS = 'kpi-value min-w-0 text-kpi leading-tight tracking-[-0.6px] font-bold my-4 [overflow-wrap:anywhere] tabular-nums'

// Возвращает пояснение к остатку бюджета
function getBalanceNote(limitCount, budgetReadable, categoryCount) {
  if (!budgetReadable) return 'Проверьте хранилище'
  if (limitCount === 0) return 'Задайте лимиты категорий'
  return limitCount < categoryCount ? 'Бюджет задан частично' : 'По всем категориям'
}

// Возвращает текст с общим бюджетом
function getBudgetText(summary, budgetReadable) {
  if (!budgetReadable) return 'Недоступен'
  return summary.limitCount ? formatTotal(summary.budgetTotal) : '—'
}

// Возвращает среднюю трату с округлением до тиына
function getAverage(total, count) {
  return count ? formatTotal((total + BigInt(Math.floor(count / 2))) / BigInt(count)) : '—'
}

// Показывает расходы, бюджет и остаток за месяц
function MonthIndicators({ summary, budgetReadable }) {
  const { total, balance, limitCount } = summary
  const count = summary.monthExpenses.length
  const hasBudget = budgetReadable && limitCount > 0
  const isOverrun = limitCount > 0 && balance < 0n

  return (
    <div
      className="relative isolate overflow-hidden grid grid-cols-1 sm:grid-cols-[1.25fr_1fr] gap-x-8 gap-y-0 mb-6 px-6 py-4 sm:p-8 rounded-xl bg-month-gradient text-on-month [&_.kpi-value]:my-2"
      role="group"
      aria-label="Показатели месяца"
    >
      <section
        className="min-w-0 sm:row-span-2 py-4 flex flex-col justify-center"
        aria-labelledby="month-title"
      >
        <span
          className="pointer-events-none absolute -right-12 -bottom-28 w-64 h-64 rounded-full bg-on-month opacity-5 -z-10"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute right-24 -bottom-36 w-64 h-64 rounded-full bg-on-month opacity-5 -z-10"
          aria-hidden="true"
        />
        <h2 id="month-title" className="text-body font-medium m-0">Потрачено за месяц</h2>
        <p
          id="total"
          className="kpi-value text-display font-bold leading-tight tracking-[-0.8px] my-4 [overflow-wrap:anywhere] tabular-nums"
          aria-live="polite"
        >
          {formatTotal(total)}
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-label mt-4">
          <p className="m-0">
            Записей:{' '}
            <strong id="dashboard-count" className="font-bold tabular-nums">{count}</strong>
          </p>
          <p id="dashboard-average" className="m-0 [overflow-wrap:anywhere] tabular-nums">{`Средняя трата ${getAverage(total, count)}`}</p>
        </div>
      </section>
      <section className={CARD_CLASS}>
        <div className="mb-2">
          <h2 className="text-body font-medium m-0">Бюджет</h2>
        </div>
        <p id="dashboard-budget" className={VALUE_CLASS}>{getBudgetText(summary, budgetReadable)}</p>
        <p id="dashboard-limits" className="text-caption m-0 [overflow-wrap:anywhere]">
          {budgetReadable ? `Лимитов задано: ${limitCount} из ${summary.categories.length}` : 'Проверьте хранилище'}
        </p>
      </section>
      <section className={`${CARD_CLASS} border-t border-on-month/20`}>
        <div className="mb-2">
          <h2 id="dashboard-balance-title" className="text-body font-medium m-0">
            {isOverrun ? 'Перерасход бюджета' : 'Остаток бюджета'}
          </h2>
        </div>
        <p id="dashboard-balance" className={`${VALUE_CLASS}${hasBudget && isOverrun ? ' underline decoration-2 underline-offset-4' : ''}`}>
          {hasBudget ? formatTotal(isOverrun ? -balance : balance) : '—'}
        </p>
        <p id="dashboard-balance-note" className="text-caption m-0 [overflow-wrap:anywhere]">
          {getBalanceNote(limitCount, budgetReadable, summary.categories.length)}
        </p>
      </section>
    </div>
  )
}

export default MonthIndicators
