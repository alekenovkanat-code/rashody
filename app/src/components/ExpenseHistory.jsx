import { Fragment } from 'react'
import { BUTTON_SECONDARY, FIELD, LABEL, SELECT } from '../lib/classes.js'
import { getCategoryColor } from '../lib/colors.js'
import { formatDate, localDate } from '../lib/dates.js'
import { formatTotal } from '../lib/money.js'
import { filterExpenses, sumExpenses } from '../lib/summary.js'
import CategoryOptions from './CategoryOptions.jsx'
import SpendCard from './SpendCard.jsx'

// У сохранённых трат нет номера: выдаём его на время работы страницы
const expenseKeys = new WeakMap()
let lastKey = 0

// Возвращает постоянный key для траты
function getExpenseKey(expense) {
  if (!expenseKeys.has(expense)) {
    lastKey += 1
    expenseKeys.set(expense, lastKey)
  }
  return expenseKeys.get(expense)
}

// Возвращает заголовок дня: «Сегодня», «Вчера» или только дату
function getDayTitle(date, today) {
  const yesterday = new Date(`${today}T12:00:00`)
  yesterday.setDate(yesterday.getDate() - 1)
  if (date === today) return `Сегодня · ${formatDate(date)}`
  if (date === localDate(yesterday)) return `Вчера · ${formatDate(date)}`
  return formatDate(date)
}

// Показывает поиск, фильтр и список трат месяца по дням
function ExpenseHistory({ monthExpenses, categories, today, filters, onFiltersChange, disabled, showUndo, onUndo, onRepeat, onEdit, onDelete }) {
  const visible = filterExpenses(monthExpenses, filters.search, filters.category)
  const hasFilters = filters.search.trim() !== '' || filters.category !== ''

  return (
    <section
      className="min-w-0 p-4 sm:p-6 rounded-lg border border-outline-variant bg-surface-container scroll-mt-6"
      id="history-section"
      aria-labelledby="list-title"
    >
      <h2 id="list-title" className="mt-0 mb-4 text-title font-semibold">Дневник расходов</h2>
      <div className="grid grid-cols-1 sm:grid-cols-[1.3fr_1fr] gap-4 [&>div]:min-w-0">
        <div>
          <label htmlFor="search-expenses" className={LABEL}>Поиск по комментарию</label>
          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="absolute left-4 top-4 w-4 h-4 text-on-surface-variant pointer-events-none"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="6" />
              <path d="m15 15 5 5" />
            </svg>
            <input
              id="search-expenses"
              type="search"
              placeholder="Например, такси"
              value={filters.search}
              onChange={(event) => onFiltersChange({ ...filters, search: event.target.value })}
              className={`${FIELD} pl-12 pr-4 py-2`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="filter-category" className={LABEL}>Категория</label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(event) => onFiltersChange({ ...filters, category: event.target.value })}
            className={SELECT}
          >
            <option value="">Все категории</option>
            <CategoryOptions categories={categories} />
          </select>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mt-4 pb-4 border-b border-outline-variant">
        <button
          id="reset-filters"
          type="button"
          onClick={() => onFiltersChange({ search: '', category: '' })}
          className={`${BUTTON_SECONDARY} w-auto m-0 text-body`}
        >
          Сбросить фильтры
        </button>
        <p id="found-total" role="status" className="text-on-surface-variant text-body-small m-0">
          {`Найдено: ${visible.length} · ${formatTotal(sumExpenses(visible))}`}
        </p>
      </div>
      <p
        id="empty"
        hidden={visible.length > 0}
        className="text-on-surface-variant text-body text-center rounded-lg bg-surface-container-high p-4 mt-4 mb-0"
      >
        {hasFilters ? 'По этим условиям трат нет.' : 'В этом месяце пока нет трат.'}
      </p>
      <div
        id="undo-panel"
        hidden={!showUndo}
        className="bg-surface-container-high border border-outline-variant p-4 my-4 rounded-lg text-body"
      >
        <p className="mt-0 mb-4">Трата удалена.</p>
        <button id="undo-delete" type="button" onClick={onUndo} className={`${BUTTON_SECONDARY} w-auto m-0 text-body`}>
          Отменить удаление
        </button>
      </div>
      <ul
        id="expenses"
        className="list-none m-0 p-0 [scrollbar-width:thin] [scrollbar-color:var(--color-outline)_transparent]"
      >
        {visible.map((expense, index) => (
          <Fragment key={getExpenseKey(expense)}>
            {expense.date !== visible[index - 1]?.date ? (
              <li className="border-0 pt-4 pb-2">
                <h3 className="text-on-surface-variant text-label font-medium m-0">{getDayTitle(expense.date, today)}</h3>
              </li>
            ) : null}
            <SpendCard
              category={expense.category}
              color={getCategoryColor(expense.category, categories)}
              amount={expense.minor}
              date={expense.date}
              comment={expense.comment}
              disabled={disabled}
              onRepeat={() => onRepeat(expense)}
              onEdit={() => onEdit(expense)}
              onDelete={() => onDelete(expense)}
            />
          </Fragment>
        ))}
      </ul>
    </section>
  )
}

export default ExpenseHistory
