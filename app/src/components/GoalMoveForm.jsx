import { useState } from 'react'
import { BUTTON_PRIMARY, BUTTON_SECONDARY, ERROR_TEXT, LABEL } from '../lib/classes.js'
import { moveAmountError } from '../lib/goals.js'
import { wholeAmountToMinor } from '../lib/money.js'
import MoneyInput from './MoneyInput.jsx'

const TEXTS = {
  deposit: { label: 'Сколько отложить, ₸', submit: 'Отложить' },
  withdraw: { label: 'Сколько взять, ₸', submit: 'Взять' },
}

// Спрашивает сумму, которую кладут в копилку или берут из неё
function GoalMoveForm({ id, kind, saved, remaining, onSave, onClose }) {
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const fieldId = `${id}-amount`

  // Проверяет сумму и сохраняет; при ошибке оставляет введённое и ставит курсор в поле
  function handleSubmit(event) {
    event.preventDefault()
    const nextError = moveAmountError(amount, kind, saved, remaining)
    if (nextError !== '') {
      setError(nextError)
      document.getElementById(fieldId).focus()
    } else {
      const minor = wholeAmountToMinor(amount)
      if (!onSave(kind === 'deposit' ? minor : -minor)) {
        setError('Не удалось сохранить. Введённое осталось, попробуйте ещё раз.')
        document.getElementById(fieldId).focus()
      }
    }
  }

  return (
    <form id={id} noValidate onSubmit={handleSubmit} className="mt-4">
      <label htmlFor={fieldId} className={LABEL}>{TEXTS[kind].label}</label>
      <div className="flex flex-wrap gap-2">
        <div className="min-w-0 flex-1 basis-40">
          <MoneyInput
            id={fieldId}
            placeholder="20 000"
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
        <button id={`${id}-save`} type="submit" className={`${BUTTON_PRIMARY} text-body`}>{TEXTS[kind].submit}</button>
        <button id={`${id}-close`} type="button" onClick={onClose} className={`${BUTTON_SECONDARY} text-body`}>Отмена</button>
      </div>
      <p id={`${fieldId}-error`} className={ERROR_TEXT} aria-live="polite">{error}</p>
    </form>
  )
}

export default GoalMoveForm
