import { useState } from 'react'
import { BUTTON_SECONDARY, ERROR_TEXT } from '../lib/classes.js'
import { formatTotal } from '../lib/money.js'
import { findMonthlyExpenses } from '../lib/insights.js'
import { expenseKey, findSubscriptionsDue } from '../lib/subscriptions.js'

// Собирает кнопки: сначала наступившие подписки, потом «Каждый месяц»; одна трата — одна кнопка
function collectButtons(expenses, subscriptions, due, today) {
  const subscriptionKeys = new Set(subscriptions.map((item) => expenseKey(item.name, item.category)))
  const fromSubscriptions = due.map((item) => ({ minor: item.minor, category: item.category, comment: item.name }))
  const fromHistory = findMonthlyExpenses(expenses, today).filter((expense) => !subscriptionKeys.has(expenseKey(expense.comment, expense.category)))
  const seen = new Set()
  return [...fromSubscriptions, ...fromHistory]
    .map((expense) => ({ ...expense, key: expenseKey(expense.comment, expense.category) }))
    .filter((expense) => !seen.has(expense.key) && seen.add(expense.key))
}

// Предлагает записать одной кнопкой подписки и траты, которые бывают каждый месяц, и напоминает о завтрашних списаниях
function MonthlyExpenses({ expenses, subscriptions, today, onAdd }) {
  const [error, setError] = useState('')
  const { tomorrow, due } = findSubscriptionsDue(subscriptions, expenses, today)
  const buttons = collectButtons(expenses, subscriptions, due, today)
  if (buttons.length === 0 && tomorrow.length === 0) return null

  // Записывает выбранную трату за сегодня; кнопка исчезает, поэтому фокус переходит в быструю строку
  function handleAdd({ minor, category, comment }) {
    const message = onAdd({ minor, category, comment })
    setError(message)
    if (message === '') document.getElementById('quick-entry').focus()
  }

  return (
    <section id="monthly-expenses" className="mb-4 sm:mb-6" aria-label="Регулярные траты">
      {tomorrow.map((item) => (
        <p key={item.id} className="mt-0 mb-2 text-body text-on-surface [overflow-wrap:anywhere]">
          {`Завтра: ${item.name}, ${formatTotal(item.minor)}`}
        </p>
      ))}
      {buttons.length > 0 ? (
        <>
          <h2 id="monthly-title" className="mt-0 mb-2 text-title-small font-semibold">Каждый месяц: записать за сегодня?</h2>
          <div className="flex flex-wrap gap-2">
            {buttons.map((expense) => (
              <button
                key={expense.key}
                type="button"
                onClick={() => handleAdd(expense)}
                className={`${BUTTON_SECONDARY} text-body`}
              >
                <span className="line-clamp-2">{`${expense.comment}, ${formatTotal(expense.minor)}`}</span>
              </button>
            ))}
          </div>
        </>
      ) : null}
      <p className={ERROR_TEXT} aria-live="polite">{error}</p>
    </section>
  )
}

export default MonthlyExpenses
