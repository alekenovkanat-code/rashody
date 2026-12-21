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
      <h2 id="budget-title" className="mt-0 mb-2 text-title font-semibold">Бюджет месяца</h2>
      <p id="budget-month" className="text-on-surface-variant text-body mt-0 mb-4 first-letter:uppercase">{formatMonth(month)}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-surface-container-high" aria-live="polite">
        <p id="budget-total" className="font-[650] text-body m-0 [overflow-wrap:anywhere]">{getBudgetText(summary, budgetReadable)}</p>
        <p id="budget-count" hidden={!budgetReadable} className="text-on-surface-variant text-body m-0 [overflow-wrap:anywhere]">
          {`Лимиты заданы: ${limitCount} из ${categories.length}`}
        </p>
        <p id="budget-spent" className="text-body m-0 [overflow-wrap:anywhere]">{`Потрачено: ${formatTotal(total)}`}</p>
        {budgetReadable && limitCount > 0 ? (
          <p id="budget-remaining" className={`text-title font-semibold m-0 [overflow-wrap:anywhere]${isOverrun ? ' text-error' : ''}`}>
            {isOverrun ? `Перерасход ${formatTotal(-balance)}` : `Осталось ${formatTotal(balance)}`}
          </p>
        ) : null}
      </div>
      <button id="copy-budget" type="button" onClick={onCopy} className={`${BUTTON_SECONDARY} w-full sm:w-auto my-4 text-body`}>
        Взять из прошлого месяца
      </button>
      <div id="budget-limits" className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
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
        className="text-body text-on-surface-variant [overflow-wrap:anywhere] empty:hidden"
      >
        {status}
      </p>
    </section>
  )
}

export default BudgetSection
