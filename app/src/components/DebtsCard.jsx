import { useState } from 'react'
import { BUTTON_PRIMARY, BUTTON_SECONDARY, CARD, ERROR_TEXT, FIELD, LABEL } from '../lib/classes.js'
import { debtDraftErrors, MAX_DEBT_COMMENT, MAX_PERSON, sortDebts } from '../lib/debts.js'
import DebtItem from './DebtItem.jsx'
import MoneyInput from './MoneyInput.jsx'

const NO_ERRORS = { person: '', amount: '', date: '', comment: '' }
// Поля формы по порядку: курсор ставится в первое поле с ошибкой
const FIELD_IDS = { person: 'debt-person', amount: 'debt-amount', date: 'debt-date', comment: 'debt-comment' }
const DIRECTION_LABELS = { owed: 'Мне должны', owe: 'Я должен' }

// Возвращает пустую форму с сегодняшней датой
function emptyDraft(today) {
  return { person: '', amount: '', direction: 'owed', date: today, comment: '' }
}

// Показывает долги: список и форму нового долга
function DebtsCard({ hidden, today, debts, readable, status, canUndo, onAdd, onRepay, onClose, onDelete, onUndo }) {
  const [draft, setDraft] = useState(() => emptyDraft(today))
  const [errors, setErrors] = useState(NO_ERRORS)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [showClosed, setShowClosed] = useState(false)
  const sorted = sortDebts(debts)
  const open = sorted.filter((debt) => debt.closed === null)
  const closed = sorted.filter((debt) => debt.closed !== null)

  // Меняет поле формы и убирает его подсказку
  function changeField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  // Показывает подсказку поля суммы, когда поле не приняло символ
  function showAmountError(message) {
    setErrors((current) => ({ ...current, amount: message }))
  }

  // Раскрывает форму и ставит курсор в первое поле
  function openForm() {
    setIsFormOpen(true)
    requestAnimationFrame(() => document.getElementById('debt-person')?.focus())
  }

  // Сворачивает и очищает форму, убирает подсказки и возвращает курсор на кнопку «Добавить долг»
  function closeForm() {
    setIsFormOpen(false)
    setDraft(emptyDraft(today))
    setErrors(NO_ERRORS)
    requestAnimationFrame(() => document.getElementById('open-debt-form')?.focus())
  }

  // Проверяет форму и добавляет долг; при ошибке ставит курсор в первое неверное поле
  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = debtDraftErrors(draft)
    const firstError = Object.keys(FIELD_IDS).find((field) => nextErrors[field] !== '')
    if (firstError) {
      setErrors(nextErrors)
      document.getElementById(FIELD_IDS[firstError]).focus()
    } else if (onAdd(draft)) {
      setDraft(emptyDraft(today))
      closeForm()
    }
  }

  return (
    <section id="debts-section" hidden={hidden} aria-labelledby="debts-title" className={CARD}>
      <h2 id="debts-title" className="mt-0 mb-1 text-title-small font-semibold">Долги</h2>
      <p className="text-on-surface-variant text-body mt-0 mb-2">Кто кому должен. Долги не считаются тратами.</p>
      {!readable ? (
        <p id="debts-error" className="text-error text-body m-0" role="alert">
          Не удалось прочитать долги. Они не показаны, а добавление отключено, чтобы ничего не стереть.
        </p>
      ) : null}
      {open.length > 0 ? (
        <ul id="debts-list" className="list-none m-0 mb-2 p-0 grid grid-cols-1 gap-2">
          {open.map((debt, index) => (
            <DebtItem key={debt.id} debt={debt} index={index} onRepay={onRepay} onClose={onClose} onDelete={onDelete} />
          ))}
        </ul>
      ) : null}
      {readable && debts.length > 0 && open.length === 0 ? <p id="debts-none-open" className="text-body mt-0 mb-2">Открытых долгов нет.</p> : null}
      {closed.length > 0 ? (
        <div className="mb-2">
          <button
            id="debts-closed-toggle"
            type="button"
            aria-expanded={showClosed}
            aria-controls="debts-closed"
            onClick={() => setShowClosed(!showClosed)}
            className={`${BUTTON_SECONDARY} text-body`}
          >
            {`${showClosed ? 'Скрыть закрытые' : 'Показать закрытые'} (${closed.length})`}
          </button>
          <ul id="debts-closed" hidden={!showClosed} className="list-none mt-2 mb-0 p-0 grid grid-cols-1 gap-2">
            {closed.map((debt, index) => (
              <DebtItem key={debt.id} debt={debt} index={open.length + index} onRepay={onRepay} onClose={onClose} onDelete={onDelete} />
            ))}
          </ul>
        </div>
      ) : null}
      {readable && debts.length === 0 ? <p id="debts-empty" className="text-body mt-0 mb-2">Долгов нет.</p> : null}
      {readable ? (
        <>
          <button id="open-debt-form" type="button" hidden={isFormOpen} aria-controls="debt-form" onClick={openForm} className={`${BUTTON_PRIMARY} w-full sm:w-auto text-body`}>
            Добавить долг
          </button>
        <form id="debt-form" hidden={!isFormOpen} noValidate onSubmit={handleSubmit}>
          <h3 className="mt-0 mb-2 text-title-small font-semibold">Новый долг</h3>
          <fieldset className="m-0 mb-2 p-0 border-0 min-w-0">
            <legend className="sr-only">Кто должен</legend>
            <div className="inline-flex p-1 rounded-full bg-surface-container-high gap-1">
              {Object.entries(DIRECTION_LABELS).map(([direction, label]) => (
                <label
                  key={direction}
                  className="min-h-11 px-4 inline-flex items-center rounded-full text-body font-semibold text-on-surface-variant cursor-pointer has-checked:bg-primary has-checked:text-on-primary has-focus-visible:outline-2 has-focus-visible:outline-secondary has-focus-visible:outline-offset-2"
                >
                  <input
                    id={`debt-direction-${direction}`}
                    type="radio"
                    name="debt-direction"
                    value={direction}
                    checked={draft.direction === direction}
                    onChange={() => changeField('direction', direction)}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-2 gap-x-4 gap-y-2 items-start">
            <div className="min-w-0">
              <label htmlFor="debt-person" className={LABEL}>Кто</label>
              <input
                id="debt-person"
                type="text"
                maxLength={MAX_PERSON}
                placeholder="Ерлан"
                aria-describedby="debt-person-error"
                aria-invalid={errors.person !== ''}
                value={draft.person}
                onChange={(event) => changeField('person', event.target.value)}
                className={`${FIELD} px-4 py-2`}
              />
              <p id="debt-person-error" className={ERROR_TEXT} aria-live="polite">{errors.person}</p>
            </div>
            <div className="min-w-0">
              <label htmlFor="debt-amount" className={LABEL}>Сумма, ₸</label>
              <MoneyInput
                id="debt-amount"
                placeholder="20 000"
                value={draft.amount}
                error={errors.amount}
                onChange={(value) => changeField('amount', value)}
                onError={showAmountError}
              />
              <p id="debt-amount-error" className={ERROR_TEXT} aria-live="polite">{errors.amount}</p>
            </div>
            <div className="min-w-0">
              <label htmlFor="debt-date" className={LABEL}>С какого числа</label>
              <input
                id="debt-date"
                type="date"
                max={today}
                aria-describedby="debt-date-error"
                aria-invalid={errors.date !== ''}
                value={draft.date}
                onChange={(event) => changeField('date', event.target.value)}
                className={`${FIELD} px-4 py-2`}
              />
              <p id="debt-date-error" className={ERROR_TEXT} aria-live="polite">{errors.date}</p>
            </div>
          </div>
          <div className="min-w-0 mt-2">
            <label htmlFor="debt-comment" className={LABEL}>Комментарий, если нужно</label>
            <input
              id="debt-comment"
              type="text"
              maxLength={MAX_DEBT_COMMENT}
              placeholder="На ремонт машины"
              aria-describedby="debt-comment-error"
              aria-invalid={errors.comment !== ''}
              value={draft.comment}
              onChange={(event) => changeField('comment', event.target.value)}
              className={`${FIELD} px-4 py-2`}
            />
            <p id="debt-comment-error" className={ERROR_TEXT} aria-live="polite">{errors.comment}</p>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            <button id="add-debt" type="submit" className={`${BUTTON_PRIMARY} w-full sm:w-auto text-body`}>Добавить долг</button>
            <button id="cancel-debt" type="button" onClick={closeForm} className={`${BUTTON_SECONDARY} w-full sm:w-auto text-body`}>Отмена</button>
          </div>
        </form>
        </>
      ) : null}
      <div className={`flex flex-wrap items-center gap-x-4 gap-y-2${status || canUndo ? ' mt-2' : ''}`}>
        <p id="debts-status" role="status" className="m-0 text-body text-on-surface-variant [overflow-wrap:anywhere] empty:hidden">{status}</p>
        {canUndo ? (
          <button id="debt-undo" type="button" onClick={onUndo} className={`${BUTTON_SECONDARY} text-body`}>Отменить</button>
        ) : null}
      </div>
    </section>
  )
}

export default DebtsCard
