import { useState } from 'react'
import { BUTTON_SECONDARY } from '../lib/classes.js'
import { formatDate } from '../lib/dates.js'
import { getRemaining } from '../lib/debts.js'
import { formatTotal } from '../lib/money.js'
import DebtPayForm from './DebtPayForm.jsx'

// Записывает сумму без переноса внутри: 20 000 ₸
function money(minor) {
  return formatTotal(minor).replaceAll(' ', '\u00a0')
}

// Возвращает строку долга: кто кому и сколько осталось
function getDebtText(debt) {
  if (debt.closed) return `Закрыт ${formatDate(debt.closed)} · было ${money(debt.minor)}`
  return `${debt.direction === 'owed' ? 'Вам должны' : 'Вы должны'} ${money(getRemaining(debt))}`
}

// Показывает один долг: остаток, возврат части, закрытие и удаление
function DebtItem({ debt, index, onRepay, onClose, onDelete }) {
  const [isPaying, setIsPaying] = useState(false)
  const id = `debt-${index}`
  const isOpen = debt.closed === null
  const paid = debt.minor - getRemaining(debt)
  const payLabel = debt.direction === 'owed' ? 'Вернули часть' : 'Отдал часть'

  // Закрывает форму возврата и возвращает курсор на кнопку
  function closeForm() {
    setIsPaying(false)
    requestAnimationFrame(() => document.getElementById(`${id}-pay-open`)?.focus())
  }

  // Ставит курсор на кнопку возврата, а если долг уже закрыт — на кнопку закрытых долгов
  function focusAfterChange() {
    requestAnimationFrame(() => (document.getElementById(`${id}-pay-open`) ?? document.getElementById('debts-closed-toggle'))?.focus())
  }

  // Сохраняет возврат; после успеха закрывает форму
  function savePayment(minor) {
    if (!onRepay(debt.id, minor)) return false
    setIsPaying(false)
    focusAfterChange()
    return true
  }

  // Закрывает долг и переводит курсор на кнопку закрытых долгов
  function closeDebt() {
    onClose(debt.id)
    requestAnimationFrame(() => document.getElementById('debts-closed-toggle')?.focus())
  }

  return (
    <li id={id} className="min-w-0 px-4 py-2 rounded-lg bg-surface">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-title-small font-semibold [overflow-wrap:anywhere]">{debt.person}</h3>
          <p
            id={`${id}-text`}
            className={`mt-1 mb-0 text-body tabular-nums [overflow-wrap:anywhere] ${isOpen ? 'font-semibold' : 'text-on-surface-variant'} ${isOpen && debt.direction === 'owe' ? 'text-error' : ''}`}
          >
            {getDebtText(debt)}
          </p>
          <p id={`${id}-date`} className="mt-1 mb-0 text-body text-on-surface-variant tabular-nums [overflow-wrap:anywhere]">
            {`с ${formatDate(debt.date)}${isOpen && paid > 0 ? ` · уже вернули ${money(paid)} из ${money(debt.minor)}` : ''}`}
          </p>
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
      {isOpen && !isPaying ? (
        <div className="flex flex-wrap gap-2 mt-2">
          <button id={`${id}-pay-open`} type="button" onClick={() => setIsPaying(true)} className={`${BUTTON_SECONDARY} text-body`}>
            {payLabel}
          </button>
          <button id={`${id}-close-debt`} type="button" onClick={closeDebt} className={`${BUTTON_SECONDARY} text-body`}>
            Закрыть долг
          </button>
        </div>
      ) : null}
      {isOpen && isPaying ? (
        <DebtPayForm
          id={`${id}-pay`}
          label={`${payLabel}, ₸`}
          remaining={getRemaining(debt)}
          onSave={savePayment}
          onClose={closeForm}
        />
      ) : null}
    </li>
  )
}

export default DebtItem
