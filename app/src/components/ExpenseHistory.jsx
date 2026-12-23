import { Fragment } from 'react'
import { BUTTON_SECONDARY, CARD, FIELD, LABEL, SELECT } from '../lib/classes.js'
import { getCategoryColor } from '../lib/colors.js'
import { formatDate, localDate } from '../lib/dates.js'
import { formatNumber, formatTotal } from '../lib/money.js'
import { filterExpenses, sumExpenses } from '../lib/summary.js'
import { hasTag, summarizeTags } from '../lib/tags.js'
import CategoryOptions from './CategoryOptions.jsx'
import SpendCard from './SpendCard.jsx'
import TagFilter from './TagFilter.jsx'

// Сколько найденных за всё время трат показывать в списке
const ALL_LIMIT = 200
// Где искать: в выбранном месяце или во всех
const SCOPES = [
  { scope: 'month', label: 'Этот месяц' },
  { scope: 'all', label: 'Все месяцы' },
]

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
function ExpenseHistory({ monthExpenses, allExpenses, categories, today, filters, onFiltersChange, disabled, showUndo, onUndo, onRepeat, onEdit, onDelete }) {
  // С выбранной меткой или в режиме «Все месяцы» список показывает траты за всё время, а не только за месяц
  const isAll = filters.scope === 'all'
  // Во всех месяцах без слова и категории вся история не показывается
  const needQuery = isAll && !filters.tag && filters.search.trim() === '' && filters.category === ''
  const found = needQuery ? [] : filterExpenses(filters.tag || isAll ? allExpenses : monthExpenses, filters.search, filters.category, filters.tag)
  const visible = isAll ? found.slice(0, ALL_LIMIT) : found
  const hasFilters = filters.search.trim() !== '' || filters.category !== '' || filters.tag !== ''
  const foundText = `${isAll ? 'Найдено за всё время' : 'Найдено'}: ${formatNumber(found.length)} · ${formatTotal(sumExpenses(found))}`
  const tagTotal = filters.tag ? sumExpenses(allExpenses.filter((expense) => hasTag(expense, filters.tag))) : 0n

  // Показывает траты метки; повторное нажатие на ту же метку снимает фильтр
  function chooseTag(tag) {
    onFiltersChange({ ...filters, tag: tag === filters.tag ? '' : tag })
  }

  return (
    <section
      className={CARD}
      id="history-section"
      aria-labelledby="list-title"
    >
      <h2 id="list-title" className="mt-0 mb-2 text-title-small font-semibold">Дневник расходов</h2>
      {/* На широком экране фильтры стоят справа от списка, а не над ним */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-x-6 lg:items-start">
      <div className="min-w-0 lg:col-start-2 lg:row-start-1">
      <div className="grid grid-cols-1 sm:grid-cols-[1.3fr_1fr] lg:grid-cols-1 gap-x-4 gap-y-2 [&>div]:min-w-0">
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
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2">
        <p id="search-scope-label" className="m-0 text-body text-on-surface-variant">Где искать</p>
        <div role="group" aria-labelledby="search-scope-label" className="inline-flex p-1 rounded-full bg-surface-container-high gap-1">
          {SCOPES.map((item) => (
            <button
              key={item.scope}
              id={`search-scope-${item.scope}`}
              type="button"
              aria-pressed={(filters.scope ?? 'month') === item.scope}
              onClick={() => onFiltersChange({ ...filters, scope: item.scope })}
              className="min-w-11 min-h-11 px-4 rounded-full text-body font-semibold text-on-surface-variant cursor-pointer aria-pressed:bg-primary aria-pressed:text-on-primary hover:bg-primary-container hover:text-on-primary-container focus-visible:outline-2 focus-visible:outline-secondary focus-visible:outline-offset-2 transition-colors motion-reduce:transition-none"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <TagFilter
        tags={summarizeTags(monthExpenses)}
        activeTag={filters.tag}
        activeTotal={tagTotal}
        onChoose={chooseTag}
        onClear={() => onFiltersChange({ ...filters, tag: '' })}
      />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mt-2 pb-2 border-b border-outline-variant lg:border-0">
        <button
          id="reset-filters"
          type="button"
          onClick={() => onFiltersChange({ search: '', category: '', tag: '', scope: 'month' })}
          className={`${BUTTON_SECONDARY} w-auto m-0 text-body`}
        >
          Сбросить фильтры
        </button>
        <p id="found-total" role="status" className="text-on-surface-variant text-body-small m-0">
          {needQuery ? '' : foundText}
        </p>
      </div>
      </div>
      <div className="min-w-0 lg:col-start-1 lg:row-start-1">
      <p
        id="empty"
        hidden={visible.length > 0}
        className="text-on-surface-variant text-body text-center rounded-lg bg-surface-container-high p-4 mt-2 mb-0"
      >
        {needQuery ? 'Напишите, что искать, или выберите категорию.' : hasFilters ? 'По этим условиям трат нет.' : 'В этом месяце пока нет трат.'}
      </p>
      <div
        id="undo-panel"
        hidden={!showUndo}
        className="flex flex-wrap items-center gap-x-4 gap-y-2 bg-surface-container-high px-4 py-2 my-2 rounded-lg text-body"
      >
        <p className="m-0">Трата удалена.</p>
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
              <li className="border-0 pt-2 lg:first:pt-0">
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
              activeTag={filters.tag}
              onTag={chooseTag}
            />
          </Fragment>
        ))}
      </ul>
      {found.length > visible.length ? (
        <p id="history-limit" className="mt-2 mb-0 text-body text-on-surface-variant">
          {`Показаны ${visible.length} последних из ${formatNumber(found.length)}. Уточните поиск.`}
        </p>
      ) : null}
      </div>
      </div>
    </section>
  )
}

export default ExpenseHistory
