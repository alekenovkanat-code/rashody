import { useState } from 'react'
import { BUTTON, BUTTON_PRIMARY, BUTTON_SECONDARY, ERROR_TEXT, LABEL } from '../lib/classes.js'
import { categoryName } from '../lib/constants.js'
import { amountError, formatForInput, formatTotal, parseAmount } from '../lib/money.js'
import CategoryIcon from './CategoryIcon.jsx'
import LimitProgress from './LimitProgress.jsx'
import MoneyInput from './MoneyInput.jsx'

const BUTTON_REMOVE = `${BUTTON} px-4 bg-on-error text-error border-error enabled:active:bg-on-error enabled:active:text-error`

// Возвращает строку под полосой: остаток или перерасход
function getBalanceText(spent, limit) {
  const balance = BigInt(limit) - spent
  return balance < 0n ? `Перерасход ${formatTotal(-balance)}` : `Осталось ${formatTotal(balance)}`
}

// Показывает лимит категории одной строкой и раскрываемую настройку
function LimitForm({ id, category, color, spent, limit, disabled, onSave }) {
  const name = categoryName(category)
  const hasLimit = limit !== undefined
  const isOverrun = hasLimit && spent > BigInt(limit)
  const [value, setValue] = useState(hasLimit ? formatForInput(limit) : '')
  const [error, setError] = useState('')
  const [isOpen, setIsOpen] = useState(false)

  // Раскрывает или сворачивает настройку; при раскрытии курсор ставится в поле
  function toggle() {
    setIsOpen(!isOpen)
    if (!isOpen) requestAnimationFrame(() => document.getElementById(id)?.focus())
  }

  // Сохраняет лимит и показывает его в поле; null убирает лимит. После успеха настройка сворачивается
  function saveValue(minor) {
    if (!onSave(category, minor)) return
    setError('')
    setValue(minor === null ? '' : formatForInput(minor))
    setIsOpen(false)
    requestAnimationFrame(() => document.getElementById(`${id}-toggle`)?.focus())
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
    <form noValidate onSubmit={handleSubmit} className="min-w-0 px-4 py-2 bg-surface rounded-lg">
      <div className="flex items-center gap-2 min-h-11" aria-live="polite">
        <CategoryIcon category={category} color={color} small />
        <h3 className="flex-1 min-w-0 m-0 text-body font-semibold [overflow-wrap:anywhere]">{name}</h3>
        <p id={`${id}-amount`} className={`m-0 text-body font-semibold tabular-nums text-right [overflow-wrap:anywhere]${isOverrun ? ' text-error' : ''}`}>
          {hasLimit ? `${formatForInput(spent)} из ${formatTotal(limit)}` : formatTotal(spent)}
        </p>
      </div>
      {hasLimit ? <LimitProgress category={category} percent={(spent * 100n) / BigInt(limit)} /> : null}
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <p className={`m-0 text-body [overflow-wrap:anywhere]${isOverrun ? ' text-error' : ' text-on-surface-variant'}`}>
          {hasLimit ? getBalanceText(spent, limit) : 'Лимит не задан'}
        </p>
        <button
          id={`${id}-toggle`}
          type="button"
          aria-expanded={isOpen}
          aria-controls={`${id}-panel`}
          onClick={toggle}
          className={`${BUTTON_SECONDARY} -mr-4 bg-transparent! text-secondary! underline underline-offset-4 text-body`}
        >
          {isOpen ? 'Свернуть' : 'Настроить лимит'}
        </button>
      </div>
      <div id={`${id}-panel`} hidden={!isOpen} className="pb-2">
        <label htmlFor={id} className={LABEL}>{`Лимит: ${name}, ₸`}</label>
        <div className="flex flex-wrap gap-2">
          <div className="flex-[1_1_140px] min-w-0">
            <MoneyInput
              id={id}
              placeholder="10 000"
              value={value}
              error={error}
              disabled={disabled}
              onChange={setValue}
              onError={setError}
            />
          </div>
          <button type="submit" disabled={disabled} className={`${BUTTON_PRIMARY} flex-[0_1_auto] text-body`}>Сохранить</button>
          <button
            type="button"
            hidden={!hasLimit}
            disabled={disabled}
            onClick={() => saveValue(null)}
            className={`${BUTTON_REMOVE} flex-[0_1_auto] text-body`}
          >
            Убрать лимит
          </button>
        </div>
        <p id={`${id}-error`} className={ERROR_TEXT} aria-live="polite">{error}</p>
      </div>
    </form>
  )
}

export default LimitForm
