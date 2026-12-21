import { BUTTON_SECONDARY, FIELD } from '../lib/classes.js'
import { currentMonth, formatMonth } from '../lib/dates.js'
import ThemeSwitch from './ThemeSwitch.jsx'

const ARROW_CLASS = `${BUTTON_SECONDARY} w-11 px-0! m-0 shrink-0 text-title`

// Показывает название раздела, выбор месяца, темы и кнопку новой траты
function PageHeader({ title, month, onMonthChange, onMonthMove, theme, themeStatus, onThemeChoose, onAddClick }) {
  return (
    <header className="mb-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-4">
        <div className="min-w-0 flex-1">
          <h1 id="page-title" className="m-0 text-headline font-bold">{title}</h1>
          <p id="month-label" className="text-on-surface-variant text-body m-0 first-letter:uppercase">{formatMonth(month)}</p>
        </div>
        <nav
          className="order-last xl:order-none w-full sm:w-auto min-w-0 flex flex-wrap sm:flex-nowrap items-center gap-2"
          aria-label="Период"
        >
          <button
            id="previous-month"
            type="button"
            aria-label="Предыдущий месяц"
            title="Предыдущий месяц"
            disabled={month === '0001-01'}
            onClick={() => onMonthMove(-1)}
            className={ARROW_CLASS}
          >
            <span aria-hidden="true">‹</span>
          </button>
          <label htmlFor="selected-month" className="sr-only">Месяц</label>
          <input
            id="selected-month"
            type="month"
            min="0001-01"
            max="9999-12"
            value={month}
            onChange={(event) => onMonthChange(event.target.value)}
            className={`${FIELD} flex-1 sm:flex-none sm:w-44! px-4 py-2`}
          />
          <button
            id="next-month"
            type="button"
            aria-label="Следующий месяц"
            title="Следующий месяц"
            disabled={month === '9999-12'}
            onClick={() => onMonthMove(1)}
            className={ARROW_CLASS}
          >
            <span aria-hidden="true">›</span>
          </button>
          <button
            id="current-month"
            type="button"
            onClick={() => onMonthChange(currentMonth())}
            className={`${BUTTON_SECONDARY} w-full sm:w-auto m-0 text-body`}
          >
            Текущий месяц
          </button>
        </nav>
        <ThemeSwitch theme={theme} onChoose={onThemeChoose} />
        <a
          id="header-add-expense"
          href="#add-expense"
          onClick={onAddClick}
          className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 px-6 py-2 rounded-sm bg-primary text-on-primary text-body font-semibold no-underline hover:bg-primary-container hover:text-on-primary-container focus-visible:outline-2 focus-visible:outline-secondary focus-visible:outline-offset-2"
        >
          <span aria-hidden="true">＋</span>
          Добавить трату
        </a>
      </div>
      <p
        id="theme-status"
        role="status"
        className="text-body-small text-on-surface-variant mt-2 mb-0 empty:hidden [overflow-wrap:anywhere]"
      >
        {themeStatus}
      </p>
    </header>
  )
}

export default PageHeader
