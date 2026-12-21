import { useRef, useState } from 'react'
import { BUTTON_PRIMARY, BUTTON_SECONDARY, ERROR_TEXT, FIELD } from '../lib/classes.js'
import { categoryName } from '../lib/constants.js'
import { formatTotal, parseAmount } from '../lib/money.js'
import { parseQuickEntry, suggestCategory } from '../lib/quickEntry.js'

// Записывает трату одной строкой: «Кофе 1 200»
function QuickEntry({ hidden, expenses, categories, added, onAdd, onUndo, onDetails }) {
  const [text, setText] = useState('')
  const [picked, setPicked] = useState('')
  const [error, setError] = useState('')
  const [undone, setUndone] = useState(false)
  const input = useRef(null)

  const entry = parseQuickEntry(text)
  const isEmpty = text.trim() === ''
  const category = categories.includes(picked) ? picked : suggestCategory(entry.comment, expenses, categories)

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
    const message = entry.error || onAdd({ minor: parseAmount(entry.amount), category, comment: entry.comment })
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

  // Переносит введённое в полную форму
  function handleDetails() {
    onDetails({ amount: entry.amount, comment: entry.comment, category })
    clear()
  }

  return (
    <section hidden={hidden} aria-labelledby="quick-entry-label" className="min-w-0 mb-6 p-4 sm:p-6 rounded-xl bg-surface-container">
      <form id="quick-entry-form" noValidate onSubmit={handleSubmit}>
        <label id="quick-entry-label" htmlFor="quick-entry" className="block mb-4 text-title font-semibold">На что потратили?</label>
        <div className="flex flex-col sm:flex-row gap-2">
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
            className={`${FIELD} sm:flex-1 min-h-12 px-4 py-2 text-title!`}
          />
          <button id="quick-entry-save" type="submit" className={`${BUTTON_PRIMARY} min-h-12 px-6! text-body`}>Записать</button>
        </div>
        <p id="quick-entry-error" className={ERROR_TEXT} aria-live="polite">{error}</p>
      </form>
      <p id="quick-entry-preview" className="mt-2 mb-0 text-body text-on-surface-variant [overflow-wrap:anywhere] empty:hidden">
        {entry.error === '' ? `Запишем: ${categoryName(category)}, ${formatTotal(parseAmount(entry.amount))}, сегодня` : ''}
      </p>
      <div hidden={isEmpty} className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Категория траты">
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
        <button
          id="quick-entry-details"
          type="button"
          onClick={handleDetails}
          className="min-h-11 min-w-11 px-4 py-2 rounded-full bg-transparent text-secondary text-body font-semibold underline underline-offset-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-secondary focus-visible:outline-offset-2"
        >
          Подробнее
        </button>
      </div>
      <div hidden={!added && !undone} className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p id="quick-entry-status" role="status" className="m-0 min-w-0 text-body [overflow-wrap:anywhere]">
          {added ? `Записано: ${categoryName(added.category)}, ${formatTotal(added.minor)}` : ''}
          {!added && undone ? 'Запись отменена' : ''}
        </p>
        <button id="quick-entry-undo" type="button" hidden={!added} onClick={handleUndo} className={`${BUTTON_SECONDARY} text-body`}>Отменить</button>
      </div>
    </section>
  )
}

export default QuickEntry
