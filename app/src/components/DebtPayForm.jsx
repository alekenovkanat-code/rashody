import { useState } from 'react'
import { BUTTON_PRIMARY, BUTTON_SECONDARY, ERROR_TEXT, LABEL } from '../lib/classes.js'
import { paymentAmountError } from '../lib/debts.js'
import { wholeAmountToMinor } from '../lib/money.js'
import MoneyInput from './MoneyInput.jsx'

// Спрашивает, сколько вернули из долга
function DebtPayForm({ id, label, remaining, onSave, onClose }) {
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const fieldId = `${id}-amount`

  // Проверяет сумму и сохраняет; при ошибке оставляет введённое и ставит курсор в поле
  function handleSubmit(event) {
    event.preventDefault()
    const nextError = paymentAmountError(amount, remaining)
    if (nextError !== '') {
      setError(nextError)
      document.getElementById(fieldId).focus()
    } else if (!onSave(wholeAmountToMinor(amount))) {
      setError('Не удалось сохранить. Введённое осталось, попробуйте ещё раз.')
      document.getElementById(fieldId).focus()
    }
  }

  return (
    <form id={id} noValidate onSubmit={handleSubmit} className="mt-4">
      <label htmlFor={fieldId} className={LABEL}>{label}</label>
      <div className="flex flex-wrap gap-2">
        <div className="min-w-0 flex-1 basis-40">
          <MoneyInput
            id={fieldId}
            placeholder="5 000"
            autoFocus
            value={amount}
            error={error}
            onChange={(value) => {
              setAmount(value)
              setError('')
            }}
            onError={setError}
          />
        </div>
        <button id={`${id}-save`} type="submit" className={`${BUTTON_PRIMARY} text-body`}>Записать</button>
        <button id={`${id}-close`} type="button" onClick={onClose} className={`${BUTTON_SECONDARY} text-body`}>Отмена</button>
      </div>
      <p id={`${fieldId}-error`} className={ERROR_TEXT} aria-live="polite">{error}</p>
    </form>
  )
}

export default DebtPayForm
