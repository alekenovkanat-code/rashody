import { formatTotal } from '../lib/money.js'

// Показывает раздел «Траты»: сумму месяца, форму и список
function ExpensesSection({ hidden, total, count, children }) {
  return (
    <section id="expenses-view" aria-label="Траты" hidden={hidden}>
      <div className="min-w-0 bg-surface-container rounded-lg p-4 shadow-level-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 pb-4 border-b border-outline-variant">
          <p className="m-0 min-w-0 text-body text-on-surface-variant">
            Сумма за месяц:{' '}
            <strong
              id="expenses-month-total"
              className="text-headline font-bold text-on-surface tabular-nums [overflow-wrap:anywhere]"
            >
              {formatTotal(total)}
            </strong>
          </p>
          <p className="m-0 text-body text-on-surface-variant">
            Записей:{' '}
            <strong id="expenses-month-count" className="text-on-surface tabular-nums">{count}</strong>
          </p>
        </div>
        {children}
      </div>
    </section>
  )
}

export default ExpensesSection
