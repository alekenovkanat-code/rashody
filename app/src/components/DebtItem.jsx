import { BUTTON_SECONDARY } from '../lib/classes.js'
import { formatDate } from '../lib/dates.js'
import { getRemaining } from '../lib/debts.js'
import { formatTotal } from '../lib/money.js'

// Возвращает строку долга: кто кому и сколько осталось
function getDebtText(debt) {
  const amount = formatTotal(getRemaining(debt)).replaceAll(' ', '\u00a0')
  return `${debt.direction === 'owed' ? 'Вам должны' : 'Вы должны'} ${amount}`
}

// Показывает один долг с кнопкой удаления
function DebtItem({ debt, index, onDelete }) {
  const id = `debt-${index}`
  return (
    <li id={id} className="min-w-0 p-4 rounded-lg bg-surface">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-title-small font-semibold [overflow-wrap:anywhere]">{debt.person}</h3>
          <p id={`${id}-text`} className={`mt-1 mb-0 text-body font-semibold tabular-nums [overflow-wrap:anywhere] ${debt.direction === 'owe' ? 'text-error' : ''}`}>
            {getDebtText(debt)}
          </p>
          <p id={`${id}-date`} className="mt-1 mb-0 text-body text-on-surface-variant tabular-nums">{`с ${formatDate(debt.date)}`}</p>
          {debt.comment ? <p className="mt-1 mb-0 text-body text-on-surface-variant [overflow-wrap:anywhere]">{debt.comment}</p> : null}
        </div>
        <button
          type="button"
          onClick={() => onDelete(debt.id)}
          aria-label={`Удалить долг «${debt.person}»`}
          className={`${BUTTON_SECONDARY} shrink-0 text-body`}
        >
          Удалить
        </button>
      </div>
    </li>
  )
}

export default DebtItem
