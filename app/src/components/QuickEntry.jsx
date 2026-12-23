import { useRef, useState } from 'react'
import { BUTTON_PRIMARY, BUTTON_SECONDARY, ERROR_TEXT, FIELD } from '../lib/classes.js'
import { categoryName } from '../lib/constants.js'
import { formatDate } from '../lib/dates.js'
import { formatTotal, parseAmount } from '../lib/money.js'
import { guessCategory, parseQuickEntry } from '../lib/quickEntry.js'
import IncomeForm from './IncomeForm.jsx'

// Возвращает «сегодня» или дату
function getDateText(date, today) {
  return !date || date === today ? 'сегодня' : formatDate(date)
}

// Записывает трату одной строкой: «Кофе 1 200»; income — запись дохода кнопкой «+ Доход»
function QuickEntry({ hidden, today, expenses, categories, added, canCreateCategory, onAdd, onUndo, onDetails, onCategoryCreate, income }) {
  const [text, setText] = useState('')
  const [picked, setPicked] = useState('')
  const [error, setError] = useState('')
  const [undone, setUndone] = useState(false)
  const [isIncomeOpen, setIsIncomeOpen] = useState(false)
  const input = useRef(null)

  const entry = parseQuickEntry(text, today)
  const isEmpty = text.trim() === ''
  const guess = guessCategory(entry.comment, expenses, categories)
  const isPicked = categories.includes(picked)
  const category = isPicked ? picked : guess.category
  // Подходящей категории нет: предлагаем создать, пока пользователь сам не выбрал другую
  const missing = !isEmpty && !isPicked && canCreateCategory ? guess.missing : ''

  // Пока видна ошибка новой записи, прежнее «Записано» не показывается
  const shownAdded = error !== '' && !isEmpty ? null : added

  // Очищает строку и выбранную категорию
  function clear() {
    setText('')
    setPicked('')
    setError('')
  }

  // Меняет текст и убирает прежние сообщения
  function handleChange(event) {
    setText(event.target.value)
    setError('')
    setUndone(false)
    if (event.target.value.trim() === '') setPicked('')
  }

  // Проверяет строку и сохраняет трату
  function handleSubmit(event) {
    event.preventDefault()
    const message = entry.error || onAdd({ minor: parseAmount(entry.amount), category, comment: entry.comment, date: entry.date })
    if (message) setError(message)
    else {
      clear()
      setUndone(false)
    }
    input.current.focus()
  }

  // Убирает только что записанную трату
  function handleUndo() {
    const message = onUndo()
    setError(message)
    setUndone(message === '')
    input.current.focus()
  }

  // Создаёт предложенную категорию и выбирает её для этой траты
  function handleCreate() {
    const message = onCategoryCreate(missing)
    if (message) setError(message)
    else setPicked(missing)
    input.current.focus()
  }

  // Раскрывает или сворачивает форму дохода; при раскрытии курсор в сумму
  function toggleIncome() {
    if (!isIncomeOpen) {
      income.onOpen()
      requestAnimationFrame(() => document.getElementById('income-quick-amount')?.focus())
    }
    setIsIncomeOpen(!isIncomeOpen)
  }

  // Сворачивает форму дохода и возвращает курсор на кнопку «+ Доход»
  function closeIncome() {
    setIsIncomeOpen(false)
    requestAnimationFrame(() => document.getElementById('income-quick-open')?.focus())
  }

  // Переносит введённое в полную форму
  function handleDetails() {
    onDetails(isEmpty ? null : { amount: entry.amount, comment: entry.comment, category, date: entry.date })
    clear()
  }

  return (
    <section hidden={hidden} aria-labelledby="quick-entry-label" className="min-w-0 mb-4 p-4 rounded-xl bg-surface-container">
      <form id="quick-entry-form" noValidate onSubmit={handleSubmit}>
        <div className="flex items-center justify-between gap-2">
          <label id="quick-entry-label" htmlFor="quick-entry" className="min-w-0 text-title-small font-semibold">На что потратили?</label>
          <div className="flex shrink-0 items-center gap-1">
            <button
              id="income-quick-open"
              type="button"
              hidden={!income.readable}
              aria-expanded={isIncomeOpen}
              aria-controls="income-quick-form"
              onClick={toggleIncome}
              className={`${BUTTON_SECONDARY} shrink-0 bg-primary-container! text-on-primary-container! text-body`}
            >
              + Доход
            </button>
            <button id="quick-entry-details" type="button" aria-controls="add-expense" onClick={handleDetails} className={`${BUTTON_SECONDARY} shrink-0 bg-transparent! underline underline-offset-4 text-body`}>Подробнее</button>
          </div>
        </div>
        <div className="flex gap-2">
          <input
            ref={input}
            id="quick-entry"
            type="text"
            autoComplete="off"
            enterKeyHint="done"
            placeholder="Кофе 1 200"
            value={text}
            onChange={handleChange}
            aria-invalid={error !== ''}
            aria-describedby="quick-entry-error quick-entry-preview"
            className={`${FIELD} flex-1 px-4 py-2`}
          />
          <button id="quick-entry-save" type="submit" className={`${BUTTON_PRIMARY} shrink-0 text-body`}>Записать</button>
        </div>
        <p id="quick-entry-error" className={ERROR_TEXT} aria-live="polite">{error}</p>
      </form>
      <IncomeForm idPrefix="income-quick" open={isIncomeOpen} today={today} onSave={income.onAdd} onClose={closeIncome} />
      <p id="income-quick-status" role="status" className="mt-2 mb-0 text-body [overflow-wrap:anywhere] empty:hidden">{income.status}</p>
      <p id="quick-entry-preview" className="mt-2 mb-0 text-body text-on-surface-variant [overflow-wrap:anywhere] empty:hidden">
        {entry.error === '' ? `Запишем: ${categoryName(category)}, ${formatTotal(parseAmount(entry.amount))}, ${getDateText(entry.date, today)}` : ''}
      </p>
      {missing ? (
        <div id="quick-entry-new-category" className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 p-4 rounded-lg bg-surface">
          <p className="m-0 min-w-0 text-body [overflow-wrap:anywhere]">{`Похоже на «${missing}». Создать категорию?`}</p>
          <button id="quick-entry-create" type="button" onClick={handleCreate} className={`${BUTTON_SECONDARY} text-body`}>
            {`Создать «${missing}»`}
          </button>
        </div>
      ) : null}
      <div hidden={isEmpty} className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Категория траты">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === category}
            onClick={() => setPicked(item)}
            className={`${item === category ? BUTTON_PRIMARY : BUTTON_SECONDARY} rounded-full! text-body`}
          >
            {categoryName(item)}
          </button>
        ))}
      </div>
      <div hidden={!shownAdded && !undone} className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p id="quick-entry-status" role="status" className="m-0 min-w-0 text-body [overflow-wrap:anywhere]">
          {shownAdded ? `Записано: ${categoryName(shownAdded.category)}, ${formatTotal(shownAdded.minor)}, ${getDateText(shownAdded.date, today)}` : ''}
          {!added && undone ? 'Запись отменена' : ''}
        </p>
        <button id="quick-entry-undo" type="button" hidden={!shownAdded} onClick={handleUndo} className={`${BUTTON_SECONDARY} text-body`}>Отменить</button>
      </div>
    </section>
  )
}

export default QuickEntry
