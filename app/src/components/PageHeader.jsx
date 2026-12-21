import { BUTTON_SECONDARY, FIELD, LABEL } from '../lib/classes.js'
import { currentMonth, formatMonth } from '../lib/dates.js'
import ThemeSwitch from './ThemeSwitch.jsx'

// Показывает название раздела, выбор месяца и темы
function PageHeader({ title, month, onMonthChange, onMonthMove, theme, themeStatus, onThemeChoose }) {
  return (
    <header className="mb-4">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 id="page-title" className="m-0 text-headline font-bold">{title}</h1>
          <p id="month-label" className="text-on-surface-variant text-body mt-2 mb-0 capitalize">{formatMonth(month)}</p>
        </div>
        <div className="flex flex-wrap items-end gap-4 min-w-0 p-4 rounded-lg border border-outline-variant bg-surface-container">
          <nav
            className="min-w-0 grid grid-cols-1 sm:grid-cols-[minmax(0,180px)_auto_auto] gap-2 items-end"
            aria-label="Период"
          >
            <div className="min-w-0">
              <label htmlFor="selected-month" className={LABEL}>Месяц</label>
              <input
                id="selected-month"
                type="month"
                min="0001-01"
                max="9999-12"
                value={month}
                onChange={(event) => onMonthChange(event.target.value)}
                className={`${FIELD} px-4 py-2`}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                id="previous-month"
                type="button"
                aria-label="Предыдущий месяц"
                disabled={month === '0001-01'}
                onClick={() => onMonthMove(-1)}
                className={`${BUTTON_SECONDARY} w-full m-0 text-body`}
              >
                Назад
              </button>
              <button
                id="next-month"
                type="button"
                aria-label="Следующий месяц"
                disabled={month === '9999-12'}
                onClick={() => onMonthMove(1)}
                className={`${BUTTON_SECONDARY} w-full m-0 text-body`}
              >
                Вперёд
              </button>
            </div>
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
        </div>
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
