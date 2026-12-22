import { summarizeDebts } from '../lib/debts.js'
import { formatTotal } from '../lib/money.js'

// Показывает в «Обзоре», сколько должны вам и сколько должны вы; ведёт в «Долги»
function DebtsSummary({ debts }) {
  const { owed, owe, count } = summarizeDebts(debts)
  if (count === 0) return null
  const parts = [owed > 0 ? `Вам должны ${formatTotal(owed)}` : '', owe > 0 ? `Вы должны ${formatTotal(owe)}` : ''].filter(Boolean)
  return (
    <p className="mt-0 mb-4 sm:mb-6 text-body">
      <a
        id="debts-summary"
        href="#debts-section"
        className="min-h-11 inline-flex items-center text-secondary font-semibold underline underline-offset-4 tabular-nums [overflow-wrap:anywhere] rounded-sm focus-visible:outline-2 focus-visible:outline-secondary"
      >
        {parts.join(' · ')}
      </a>
    </p>
  )
}

export default DebtsSummary
