import { formatTotal } from '../lib/money.js'

// Показывает раздел «Траты»: сумму месяца с кнопкой показа списка, форму и список
function ExpensesSection({ hidden, total, count, toggle, children }) {
  return (
    <section id="expenses-view" aria-label="Траты" hidden={hidden}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 mb-2 rounded-xl bg-surface-container">
          <p className="m-0 min-w-0 text-body text-on-surface-variant">
            Сумма за месяц:{' '}
            <strong
              id="expenses-month-total"
              className="text-title font-bold text-on-surface tabular-nums [overflow-wrap:anywhere]"
            >
              {formatTotal(total)}
            </strong>
          </p>
          <p className="m-0 text-body text-on-surface-variant">
            Записей:{' '}
            <strong id="expenses-month-count" className="text-on-surface tabular-nums">{count}</strong>
          </p>
          {toggle}
        </div>
        {children}
      </div>
    </section>
  )
}

export default ExpensesSection
