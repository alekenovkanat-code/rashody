import { useRef, useState } from 'react'
import { BUTTON_SECONDARY, ERROR_TEXT, FIELD, LABEL } from '../lib/classes.js'

// Показывает отдельную форму добавления категории без отправки траты.
function CategoryCreator({ onAdd }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const input = useRef(null)

  // Добавляет категорию и сохраняет введённое при ошибке.
  function handleSubmit(event) {
    event.preventDefault()
    const trimmed = name.trim()
    const message = !trimmed ? 'Введите название категории'
      : trimmed.length > 50 ? 'Название — не больше 50 символов' : onAdd(trimmed)
    if (message) {
      setError(message)
      input.current.focus()
    } else {
      setName('')
      setError('')
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 pt-4 border-t border-outline-variant min-w-0">
      <label htmlFor="new-category" className={LABEL}>Новая категория</label>
      <div className="flex flex-col sm:flex-row gap-2 items-start">
        <input
          ref={input}
          id="new-category"
          type="text"
          value={name}
          onChange={(event) => { setName(event.target.value); setError('') }}
          aria-invalid={error !== ''}
          aria-describedby="new-category-error"
          className={`${FIELD} px-4 py-2 sm:flex-1`}
        />
        <button type="submit" className={`${BUTTON_SECONDARY} text-body sm:shrink-0`}>Добавить категорию</button>
      </div>
      <p id="new-category-error" className={ERROR_TEXT} aria-live="polite">{error}</p>
    </form>
  )
}

export default CategoryCreator
