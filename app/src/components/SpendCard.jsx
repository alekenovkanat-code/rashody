import { BUTTON } from '../lib/classes.js'
import { categoryName } from '../lib/constants.js'
import { formatDate } from '../lib/dates.js'
import { formatTotal } from '../lib/money.js'
import CategoryIcon from './CategoryIcon.jsx'

const ACTION = `${BUTTON} px-2 border-transparent text-caption`
const ACTION_USUAL = `${ACTION} bg-surface-container-high text-on-surface enabled:active:bg-primary enabled:active:text-on-primary`
const ACTION_DELETE = `${ACTION} bg-on-error text-error enabled:active:bg-on-error enabled:active:text-error`

// Показывает одну трату с кнопками действий; amount — сумма в тиынах
function SpendCard({ category, amount, date, comment, disabled, onRepeat, onEdit, onDelete }) {
  return (
    <li className="grid grid-cols-[44px_minmax(0,1fr)] min-[1280px]:grid-cols-[44px_minmax(0,1fr)_auto] items-start gap-2 py-2 border-b border-outline-variant last:border-0">
      <CategoryIcon category={category} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 text-body">
          <span className="min-w-0 font-medium [overflow-wrap:anywhere]">{categoryName(category)}</span>
          <strong className="min-w-0 max-w-full text-title font-bold leading-tight text-right [overflow-wrap:anywhere] tabular-nums">
            {formatTotal(amount)}
          </strong>
        </div>
        <time className="sr-only" dateTime={date}>{formatDate(date)}</time>
        {comment ? (
          <p className="mt-2 mb-0 text-body text-on-surface [overflow-wrap:anywhere] whitespace-pre-wrap">{comment}</p>
        ) : null}
      </div>
      <div className="col-span-full min-[1280px]:col-span-1 grid grid-cols-3 gap-2 min-[1280px]:self-center">
        <button type="button" disabled={disabled} onClick={onRepeat} className={ACTION_USUAL}>Повторить</button>
        <button type="button" disabled={disabled} onClick={onEdit} className={ACTION_USUAL}>Изменить</button>
        <button type="button" disabled={disabled} onClick={onDelete} className={ACTION_DELETE}>Удалить</button>
      </div>
    </li>
  )
}

export default SpendCard
