import { useState } from 'react'
import { BUTTON_SECONDARY, ERROR_TEXT } from '../lib/classes.js'
import { formatTotal } from '../lib/money.js'
import { findMonthlyExpenses } from '../lib/insights.js'
import { expenseKey } from '../lib/sameExpense.js'
import { findSubscriptionsDue } from '../lib/subscriptions.js'

// Сколько кнопок показывать сразу, чтобы итог месяца оставался на первом экране
const MAX_BUTTONS = 4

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
  const allButtons = collectButtons(expenses, subscriptions, due, today)
  const buttons = allButtons.slice(0, MAX_BUTTONS)
  const hiddenCount = allButtons.length - buttons.length
  if (buttons.length === 0 && tomorrow.length === 0) return null

  // Записывает выбранную трату за сегодня; кнопка исчезает, поэтому фокус переходит в быструю строку
  function handleAdd({ minor, category, comment }) {
    const message = onAdd({ minor, category, comment })
    setError(message)
    if (message === '') document.getElementById('quick-entry').focus()
  }

  return (
    <section id="monthly-expenses" className="mb-4" aria-label="Регулярные траты">
      {tomorrow.map((item) => (
        <p key={item.id} className="mt-0 mb-2 text-body text-on-surface [overflow-wrap:anywhere]">
          {`Завтра: ${item.name}, ${formatTotal(item.minor)}`}
        </p>
      ))}
      {buttons.length > 0 ? (
        <>
          <h2 id="monthly-title" className="mt-0 mb-2 text-title-small font-semibold">Каждый месяц: записать за сегодня?</h2>
          {/* На телефоне кнопки в один ряд, который листается вбок, чтобы итог месяца оставался на первом экране */}
          <div className="flex gap-2 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:thin] sm:flex-wrap sm:overflow-visible sm:pb-0">
            {buttons.map((expense) => (
              <button
                key={expense.key}
                type="button"
                onClick={() => handleAdd(expense)}
                className={`${BUTTON_SECONDARY} shrink-0 max-w-[80%] sm:max-w-full text-body`}
              >
                <span className="line-clamp-2">{`${expense.comment}, ${formatTotal(expense.minor)}`}</span>
              </button>
            ))}
          </div>
          {hiddenCount > 0 ? (
            <p id="monthly-more" className="mt-2 mb-0 text-body text-on-surface-variant">{`Ещё ${hiddenCount} — появятся, когда запишете эти`}</p>
          ) : null}
        </>
      ) : null}
      <p className={ERROR_TEXT} aria-live="polite">{error}</p>
    </section>
  )
}

export default MonthlyExpenses
