import { BUTTON_SECONDARY, CARD } from '../lib/classes.js'
import { incomesTotal, monthIncomes } from '../lib/incomes.js'
import { formatTotal } from '../lib/money.js'

// Показывает баланс месяца: доходы минус расходы. Без доходов — приглашение записать доход
function BalanceCard({ month, incomes, readable, expensesTotal, onIncomeOpen }) {
  const shown = monthIncomes(incomes, month)
  const income = BigInt(incomesTotal(shown))
  const balance = income - expensesTotal
  const isMinus = balance < 0n
  const hasIncome = shown.length > 0

  return (
    <section id="balance-section" aria-labelledby="balance-title" className={`${CARD} mb-4 bg-success/10! border border-success`}>
      <h2 id="balance-title" className="m-0 text-title-small font-semibold">Баланс</h2>
      {!readable ? (
        <p id="balance-error" className="text-error text-body mt-2 mb-0" role="alert">Не удалось прочитать доходы, баланс не посчитан.</p>
      ) : null}
      {readable && hasIncome ? (
        <>
          <p id="balance-total" className={`mt-1 mb-0 text-headline font-bold tabular-nums [overflow-wrap:anywhere]${isMinus ? ' text-error' : ''}`}>
            {isMinus ? `−${formatTotal(-balance)}` : formatTotal(balance)}
          </p>
          {isMinus ? (
            <p id="balance-warning" className="mt-1 mb-0 text-body text-error font-semibold">{`Расходы больше доходов на ${formatTotal(-balance)}`}</p>
          ) : null}
          <p id="balance-details" className="mt-1 mb-0 text-body text-on-surface-variant tabular-nums [overflow-wrap:anywhere]">
            {`Доходы ${formatTotal(income)} · Расходы ${formatTotal(expensesTotal)}`}
          </p>
        </>
      ) : null}
      {readable && !hasIncome ? (
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <p id="balance-empty" className="m-0 min-w-0 text-body">Запишите доход, чтобы видеть баланс</p>
          <button id="balance-income-open" type="button" aria-controls="income-quick-form" onClick={onIncomeOpen} className={`${BUTTON_SECONDARY} text-body`}>
            + Доход
          </button>
        </div>
      ) : null}
    </section>
  )
}

export default BalanceCard
