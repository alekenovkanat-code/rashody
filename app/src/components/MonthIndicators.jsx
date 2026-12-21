import { formatTotal } from '../lib/money.js'
import Icon from './Icon.jsx'

const CARD_CLASS = 'min-w-0 rounded-lg bg-surface-container p-4 sm:p-6 border border-outline-variant'
const VALUE_CLASS = 'kpi-value min-w-0 text-kpi leading-tight tracking-[-0.6px] font-bold my-4 [overflow-wrap:anywhere] tabular-nums'
const ICON_CLASS = 'inline-flex items-center justify-center w-8 h-8 rounded-sm bg-surface-container-high text-secondary shrink-0'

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
      className="grid grid-cols-1 min-[375px]:grid-cols-2 gap-4 mb-4 [&_.kpi-value]:my-2"
      role="group"
      aria-label="Показатели месяца"
    >
      <section
        className="relative isolate min-w-0 col-span-full overflow-hidden rounded-xl bg-month-gradient text-on-primary p-6 sm:p-8 shadow-level-2"
        aria-labelledby="month-title"
      >
        <span
          className="pointer-events-none absolute -right-12 -bottom-28 w-64 h-64 rounded-full bg-on-primary opacity-5 -z-10"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute right-24 -bottom-36 w-64 h-64 rounded-full bg-on-primary opacity-5 -z-10"
          aria-hidden="true"
        />
        <h2 id="month-title" className="text-body font-medium m-0">Расходы за месяц</h2>
        <p
          id="total"
          className="kpi-value text-display font-bold leading-tight tracking-[-0.8px] my-4 [overflow-wrap:anywhere] tabular-nums"
          aria-live="polite"
        >
          {formatTotal(total)}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-body mt-4 pt-4 border-t border-on-primary/20">
          <p className="m-0">
            Записей:{' '}
            <strong id="dashboard-count" className="font-bold tabular-nums">{count}</strong>
          </p>
          <p id="dashboard-average" className="m-0 [overflow-wrap:anywhere] tabular-nums">{`Средняя трата ${getAverage(total, count)}`}</p>
        </div>
      </section>
      <section className={CARD_CLASS}>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className={ICON_CLASS} aria-hidden="true">
            <Icon className="w-6 h-6"><path d="M5 20v-6m7 6V8m7 12V3" /></Icon>
          </span>
          <h2 className="text-body text-on-surface-variant font-medium m-0">Бюджет</h2>
        </div>
        <p id="dashboard-budget" className={VALUE_CLASS}>{getBudgetText(summary, budgetReadable)}</p>
        <p id="dashboard-limits" className="text-caption text-on-surface-variant m-0 [overflow-wrap:anywhere]">
          {budgetReadable ? `Лимитов задано: ${limitCount} из ${summary.categories.length}` : 'Проверьте хранилище'}
        </p>
      </section>
      <section className={`${CARD_CLASS}${hasBudget && isOverrun ? ' border-error' : ''}`}>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className={ICON_CLASS} aria-hidden="true">
            <Icon className="w-6 h-6">
              <path d="M21 12h-9V3a9 9 0 1 0 9 9Z" />
              <path d="M15 3.5A9 9 0 0 1 20.5 9H15Z" />
            </Icon>
          </span>
          <h2 id="dashboard-balance-title" className="text-body text-on-surface-variant font-medium m-0">
            {isOverrun ? 'Перерасход бюджета' : 'Остаток бюджета'}
          </h2>
        </div>
        <p id="dashboard-balance" className={`${VALUE_CLASS}${hasBudget && isOverrun ? ' text-error' : ''}`}>
          {hasBudget ? formatTotal(isOverrun ? -balance : balance) : '—'}
        </p>
        <p id="dashboard-balance-note" className="text-caption text-on-surface-variant m-0 [overflow-wrap:anywhere]">
          {getBalanceNote(limitCount, budgetReadable, summary.categories.length)}
        </p>
      </section>
    </div>
  )
}

export default MonthIndicators
