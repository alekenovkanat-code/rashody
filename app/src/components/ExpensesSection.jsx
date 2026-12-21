import { formatTotal } from '../lib/money.js'

// Показывает раздел «Траты»: сумму месяца, форму и список
function ExpensesSection({ hidden, total, count, children }) {
  return (
    <section id="expenses-view" aria-label="Траты" hidden={hidden}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 p-4 sm:p-6 mb-4 rounded-lg bg-surface-container border border-outline-variant">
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
