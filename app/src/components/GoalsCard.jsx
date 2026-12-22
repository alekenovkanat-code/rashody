import { useState } from 'react'
import { BUTTON_PRIMARY, BUTTON_SECONDARY, CARD, ERROR_TEXT, FIELD, LABEL } from '../lib/classes.js'
import { goalDraftErrors, MAX_GOAL_NAME, MAX_GOALS } from '../lib/goals.js'
import GoalItem from './GoalItem.jsx'
import MoneyInput from './MoneyInput.jsx'

const EMPTY_DRAFT = { name: '', amount: '', deadline: '' }
const NO_ERRORS = { name: '', amount: '', deadline: '' }
// Поля формы по порядку: курсор ставится в первое поле с ошибкой
const FIELD_IDS = { name: 'goal-name', amount: 'goal-amount', deadline: 'goal-deadline' }

// Показывает копилку: цели и форму новой цели
function GoalsCard({ hidden, today, goals, readable, status, canUndo, onAdd, onMove, onDelete, onUndo }) {
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [errors, setErrors] = useState(NO_ERRORS)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const currentMonth = today.slice(0, 7)
  const isFull = goals.length >= MAX_GOALS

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
    requestAnimationFrame(() => document.getElementById('goal-name')?.focus())
  }

  // Сворачивает и очищает форму, убирает подсказки и возвращает курсор на кнопку «Добавить цель»
  function closeForm() {
    setIsFormOpen(false)
    setDraft(EMPTY_DRAFT)
    setErrors(NO_ERRORS)
    requestAnimationFrame(() => document.getElementById('open-goal-form')?.focus())
  }

  // Проверяет форму и добавляет цель; при ошибке ставит курсор в первое неверное поле
  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = goalDraftErrors(draft, currentMonth)
    const firstError = Object.keys(FIELD_IDS).find((field) => nextErrors[field] !== '')
    if (firstError) {
      setErrors(nextErrors)
      document.getElementById(FIELD_IDS[firstError]).focus()
    } else if (onAdd(draft)) {
      setDraft(EMPTY_DRAFT)
      closeForm()
    }
  }

  return (
    <section id="goals-section" hidden={hidden} aria-labelledby="goals-title" className={CARD}>
      <h2 id="goals-title" className="mt-0 mb-1 text-title-small font-semibold">Копилка</h2>
      <p className="text-on-surface-variant text-body mt-0 mb-2">Цели, на которые вы откладываете. Отложенное не считается тратой.</p>
      {!readable ? (
        <p id="goals-error" className="text-error text-body m-0" role="alert">
          Не удалось прочитать цели копилки. Они не показаны, а добавление отключено, чтобы ничего не стереть.
        </p>
      ) : null}
      {goals.length > 0 ? (
        <ul id="goals-list" className="list-none m-0 mb-2 p-0 grid grid-cols-1 gap-2">
          {goals.map((goal, index) => (
            <GoalItem key={goal.id} goal={goal} index={index} currentMonth={currentMonth} onMove={onMove} onDelete={onDelete} />
          ))}
        </ul>
      ) : null}
      {readable && goals.length === 0 ? <p id="goals-empty" className="text-body mt-0 mb-2">Целей пока нет. Добавьте первую.</p> : null}
      {readable && isFull ? (
        <p id="goals-full" className="text-body text-on-surface-variant mt-0 mb-2">{`Целей уже ${MAX_GOALS} — это максимум. Удалите одну, чтобы добавить новую.`}</p>
      ) : null}
      {readable && !isFull ? (
        <>
          <button id="open-goal-form" type="button" hidden={isFormOpen} aria-controls="goal-form" onClick={openForm} className={`${BUTTON_PRIMARY} w-full sm:w-auto text-body`}>
            Добавить цель
          </button>
        <form id="goal-form" hidden={!isFormOpen} noValidate onSubmit={handleSubmit}>
          <h3 className="mt-0 mb-2 text-title-small font-semibold">Новая цель</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-2 gap-x-4 gap-y-2 items-start">
            <div className="min-w-0">
              <label htmlFor="goal-name" className={LABEL}>Название</label>
              <input
                id="goal-name"
                type="text"
                maxLength={MAX_GOAL_NAME}
                placeholder="Отпуск"
                aria-describedby="goal-name-error"
                aria-invalid={errors.name !== ''}
                value={draft.name}
                onChange={(event) => changeField('name', event.target.value)}
                className={`${FIELD} px-4 py-2`}
              />
              <p id="goal-name-error" className={ERROR_TEXT} aria-live="polite">{errors.name}</p>
            </div>
            <div className="min-w-0">
              <label htmlFor="goal-amount" className={LABEL}>Сколько собрать, ₸</label>
              <MoneyInput
                id="goal-amount"
                placeholder="500 000"
                value={draft.amount}
                error={errors.amount}
                onChange={(value) => changeField('amount', value)}
                onError={showAmountError}
              />
              <p id="goal-amount-error" className={ERROR_TEXT} aria-live="polite">{errors.amount}</p>
            </div>
            <div className="min-w-0">
              <label htmlFor="goal-deadline" className={LABEL}>К какому месяцу</label>
              <input
                id="goal-deadline"
                type="month"
                min={currentMonth}
                max="9999-12"
                aria-describedby="goal-deadline-error"
                aria-invalid={errors.deadline !== ''}
                value={draft.deadline}
                onChange={(event) => changeField('deadline', event.target.value)}
                className={`${FIELD} px-4 py-2`}
              />
              <p id="goal-deadline-error" className={ERROR_TEXT} aria-live="polite">{errors.deadline}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            <button id="add-goal" type="submit" className={`${BUTTON_PRIMARY} w-full sm:w-auto text-body`}>Добавить цель</button>
            <button id="cancel-goal" type="button" onClick={closeForm} className={`${BUTTON_SECONDARY} w-full sm:w-auto text-body`}>Отмена</button>
          </div>
        </form>
        </>
      ) : null}
      <div className={`flex flex-wrap items-center gap-x-4 gap-y-2${status || canUndo ? ' mt-2' : ''}`}>
        <p id="goals-status" role="status" className="m-0 text-body text-on-surface-variant [overflow-wrap:anywhere] empty:hidden">{status}</p>
        {canUndo ? (
          <button id="goal-undo" type="button" onClick={onUndo} className={`${BUTTON_SECONDARY} text-body`}>Отменить</button>
        ) : null}
      </div>
    </section>
  )
}

export default GoalsCard
