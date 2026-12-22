import { BUTTON_SECONDARY, CARD } from '../lib/classes.js'
import { getCategoryColor } from '../lib/colors.js'
import { formatMonth } from '../lib/dates.js'
import { formatTotal } from '../lib/money.js'
import LimitForm from './LimitForm.jsx'

// Возвращает текст об общем бюджете
function getBudgetText(summary, budgetReadable) {
  if (!budgetReadable) return 'Бюджет недоступен'
  return summary.limitCount ? `Общий бюджет: ${formatTotal(summary.budgetTotal)}` : 'Бюджет не задан'
}

// Показывает раздел «Бюджет»: сводку и лимиты категорий
function BudgetSection({ hidden, month, summary, budgetReadable, limitsVersion, status, onLimitSave, onCopy }) {
  const { balance, total, limits, limitCount, categories } = summary
  const isOverrun = balance < 0n

  return (
    <section id="budget-section" hidden={hidden} aria-labelledby="budget-title" className={CARD}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 mb-2">
        <h2 id="budget-title" className="m-0 text-title-small font-semibold">Бюджет месяца</h2>
        <p id="budget-month" className="text-on-surface-variant text-body m-0 first-letter:uppercase">{formatMonth(month)}</p>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-2 rounded-lg bg-surface-container-high" aria-live="polite">
        <p id="budget-total" className="font-[650] text-body m-0 [overflow-wrap:anywhere]">{getBudgetText(summary, budgetReadable)}</p>
        <p id="budget-spent" className="text-body m-0 [overflow-wrap:anywhere]">{`Потрачено: ${formatTotal(total)}`}</p>
        {budgetReadable && limitCount > 0 ? (
          <p id="budget-remaining" className={`text-body font-semibold m-0 [overflow-wrap:anywhere]${isOverrun ? ' text-error' : ''}`}>
            {isOverrun ? `Перерасход ${formatTotal(-balance)}` : `Осталось ${formatTotal(balance)}`}
          </p>
        ) : null}
        <p id="budget-count" hidden={!budgetReadable} className="text-on-surface-variant text-body m-0 [overflow-wrap:anywhere]">
          {`Лимиты заданы: ${limitCount} из ${categories.length}`}
        </p>
      </div>
      <button id="copy-budget" type="button" onClick={onCopy} className={`${BUTTON_SECONDARY} w-full sm:w-auto my-2 text-body`}>
        Взять из прошлого месяца
      </button>
      <div id="budget-limits" className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-start">
        {categories.map(({ category, amount }, index) => (
          <LimitForm
            key={`${month}-${limitsVersion}-${category}`}
            id={`limit-${index}`}
            category={category}
            color={getCategoryColor(category, categories.map((item) => item.category))}
            spent={amount}
            limit={limits[category]}
            disabled={!budgetReadable}
            onSave={onLimitSave}
          />
        ))}
      </div>
      <p
        id="budget-status"
        role="status"
        className="mt-2 mb-0 text-body text-on-surface-variant [overflow-wrap:anywhere] empty:hidden"
      >
        {status}
      </p>
    </section>
  )
}

export default BudgetSection
