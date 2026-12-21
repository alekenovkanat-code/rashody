import { useState } from 'react'
import { BUTTON, BUTTON_PRIMARY, ERROR_TEXT, LABEL } from '../lib/classes.js'
import { categoryName } from '../lib/constants.js'
import { amountError, formatForInput, formatTotal, parseAmount } from '../lib/money.js'
import CategoryIcon from './CategoryIcon.jsx'
import LimitProgress from './LimitProgress.jsx'
import MoneyInput from './MoneyInput.jsx'

const BUTTON_REMOVE = `${BUTTON} px-4 bg-on-error text-error border-error enabled:active:bg-on-error enabled:active:text-error`

// Показывает лимит категории и его настройку
function LimitForm({ id, category, color, spent, limit, disabled, onSave }) {
  const name = categoryName(category)
  const hasLimit = limit !== undefined
  const [value, setValue] = useState(hasLimit ? formatForInput(limit) : '')
  const [error, setError] = useState('')

  // Сохраняет лимит и показывает его в поле; null убирает лимит
  function saveValue(minor) {
    if (!onSave(category, minor)) return
    setError('')
    setValue(minor === null ? '' : formatForInput(minor))
  }

  // Проверяет и сохраняет введённый лимит
  function handleSubmit(event) {
    event.preventDefault()
    const minor = parseAmount(value)
    if (minor === null) {
      setError(amountError(value))
      document.getElementById(id).focus()
    } else {
      setError('')
      saveValue(minor)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="min-w-0 p-4 bg-surface rounded-lg border border-outline-variant">
      <h3 className="flex flex-wrap items-center justify-between gap-2 mt-0 mb-2 text-body font-semibold [&_.category-icon]:w-8 [&_.category-icon]:h-8">
        {name}
        <CategoryIcon category={category} color={color} />
      </h3>
      <p className="text-body my-2 [overflow-wrap:anywhere] text-on-surface-variant">
        {hasLimit ? `Лимит: ${formatTotal(limit)}` : 'Лимит не задан'}
      </p>
      <div aria-live="polite">
        <p className="text-body my-2 [overflow-wrap:anywhere]">{`Потрачено: ${formatTotal(spent)}`}</p>
        {hasLimit ? <LimitProgress category={category} spent={spent} limit={limit} /> : null}
      </div>
      <details>
        <summary className="min-h-11 min-w-11 py-2 cursor-pointer text-body text-secondary focus-visible:outline-secondary! focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2">
          Настроить лимит
        </summary>
        <label htmlFor={id} className={LABEL}>{`Лимит: ${name}, ₸`}</label>
        <MoneyInput
          id={id}
          placeholder="10 000"
          value={value}
          error={error}
          disabled={disabled}
          onChange={setValue}
          onError={setError}
        />
        <p id={`${id}-error`} className={ERROR_TEXT} aria-live="polite">{error}</p>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={disabled} className={`${BUTTON_PRIMARY} flex-[1_1_100px] mt-2 text-body`}>Сохранить</button>
          <button
            type="button"
            hidden={!hasLimit}
            disabled={disabled}
            onClick={() => saveValue(null)}
            className={`${BUTTON_REMOVE} flex-[1_1_100px] mt-2 text-body`}
          >
            Убрать лимит
          </button>
        </div>
      </details>
    </form>
  )
}

export default LimitForm
