import { useState } from 'react'
import { BUTTON_SECONDARY, ERROR_TEXT } from '../lib/classes.js'
import { formatTotal } from '../lib/money.js'
import { findMonthlyExpenses } from '../lib/insights.js'

// Предлагает записать одной кнопкой траты, которые бывают каждый месяц
function MonthlyExpenses({ expenses, today, onAdd }) {
  const [error, setError] = useState('')
  const monthly = findMonthlyExpenses(expenses, today)
  if (monthly.length === 0) return null

  // Записывает выбранную трату за сегодня; кнопка исчезает, поэтому фокус переходит в быструю строку
  function handleAdd({ minor, category, comment }) {
    const message = onAdd({ minor, category, comment })
    setError(message)
    if (message === '') document.getElementById('quick-entry').focus()
  }

  return (
    <section id="monthly-expenses" className="mb-4 sm:mb-6" aria-labelledby="monthly-title">
      <h2 id="monthly-title" className="mt-0 mb-2 text-title-small font-semibold">Каждый месяц: записать за сегодня?</h2>
      <div className="flex flex-wrap gap-2">
        {monthly.map((expense) => (
          <button
            key={`${expense.category} ${expense.comment}`}
            type="button"
            onClick={() => handleAdd(expense)}
            className={`${BUTTON_SECONDARY} text-body`}
          >
            <span className="line-clamp-2">{`${expense.comment}, ${formatTotal(expense.minor)}`}</span>
          </button>
        ))}
      </div>
      <p className={ERROR_TEXT} aria-live="polite">{error}</p>
    </section>
  )
}

export default MonthlyExpenses
