import { useState } from 'react'
import { BUTTON_PRIMARY, BUTTON_SECONDARY, ERROR_TEXT, FIELD, LABEL } from '../lib/classes.js'
import { MIN_DATE } from '../lib/dates.js'
import { incomeDraftErrors, MAX_INCOME_SOURCE } from '../lib/incomes.js'
import MoneyInput from './MoneyInput.jsx'

const NO_ERRORS = { amount: '', source: '', date: '' }
// Поля по порядку: курсор ставится в первое поле с ошибкой
const FIELDS = ['amount', 'source', 'date']

// Форма «Добавить доход»: сумма, источник и дата. idPrefix различает формы сверху и в карточке
function IncomeForm({ idPrefix, open, today, onSave, onClose }) {
  const [draft, setDraft] = useState({ amount: '', source: '', date: today })
  const [errors, setErrors] = useState(NO_ERRORS)

  // Меняет поле формы и убирает его подсказку
  function changeField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  // Показывает подсказку суммы, когда поле не приняло символ
  function showAmountError(message) {
    setErrors((current) => ({ ...current, amount: message }))
  }

  // Очищает форму и сворачивает её; saved — доход записан
  function reset(saved) {
    setDraft({ amount: '', source: '', date: today })
    setErrors(NO_ERRORS)
    onClose(saved)
  }

  // Проверяет поля и записывает доход; при ошибке курсор в первое неверное поле
  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = incomeDraftErrors(draft)
    const firstError = FIELDS.find((field) => nextErrors[field] !== '')
    if (firstError) {
      setErrors(nextErrors)
      document.getElementById(`${idPrefix}-${firstError}`).focus()
    } else if (onSave(draft)) {
      reset(true)
    }
  }

  return (
    <form id={`${idPrefix}-form`} hidden={!open} noValidate onSubmit={handleSubmit} className="mt-2 p-4 rounded-lg bg-surface min-w-0">
      <h3 className="mt-0 mb-2 text-title-small font-semibold">Добавить доход</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-2 items-start">
        <div className="min-w-0">
          <label htmlFor={`${idPrefix}-amount`} className={LABEL}>Сумма, ₸</label>
          <MoneyInput
            id={`${idPrefix}-amount`}
            placeholder="250 000"
            value={draft.amount}
            error={errors.amount}
            onChange={(value) => changeField('amount', value)}
            onError={showAmountError}
          />
          <p id={`${idPrefix}-amount-error`} className={ERROR_TEXT} aria-live="polite">{errors.amount}</p>
        </div>
        <div className="min-w-0">
          <label htmlFor={`${idPrefix}-source`} className={LABEL}>Источник</label>
          <input
            id={`${idPrefix}-source`}
            type="text"
            maxLength={MAX_INCOME_SOURCE + 10}
            placeholder="Зарплата"
            aria-describedby={`${idPrefix}-source-error`}
            aria-invalid={errors.source !== ''}
            value={draft.source}
            onChange={(event) => changeField('source', event.target.value)}
            className={`${FIELD} px-4 py-2`}
          />
          <p id={`${idPrefix}-source-error`} className={ERROR_TEXT} aria-live="polite">{errors.source}</p>
        </div>
        <div className="min-w-0">
          <label htmlFor={`${idPrefix}-date`} className={LABEL}>Дата</label>
          <input
            id={`${idPrefix}-date`}
            type="date"
            min={MIN_DATE}
            max={today}
            aria-describedby={`${idPrefix}-date-error`}
            aria-invalid={errors.date !== ''}
            value={draft.date}
            onChange={(event) => changeField('date', event.target.value)}
            className={`${FIELD} px-4 py-2`}
          />
          <p id={`${idPrefix}-date-error`} className={ERROR_TEXT} aria-live="polite">{errors.date}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mt-2">
        <button id={`${idPrefix}-save`} type="submit" className={`${BUTTON_PRIMARY} w-full sm:w-auto text-body`}>Записать доход</button>
        <button id={`${idPrefix}-cancel`} type="button" onClick={() => reset(false)} className={`${BUTTON_SECONDARY} w-full sm:w-auto text-body`}>
          Отмена
        </button>
      </div>
    </form>
  )
}

export default IncomeForm
