import { Fragment } from 'react'
import { BUTTON } from '../lib/classes.js'
import { categoryName } from '../lib/constants.js'
import { formatDate } from '../lib/dates.js'
import { formatTotal } from '../lib/money.js'
import { splitComment } from '../lib/tags.js'
import CategoryIcon from './CategoryIcon.jsx'

const ACTION = `${BUTTON} px-2 border-transparent text-caption`
const ACTION_USUAL = `${ACTION} bg-surface-container text-on-surface-variant enabled:active:bg-primary enabled:active:text-on-primary`
const TAG_LINK = [
  'inline-flex items-center min-h-11 align-middle font-semibold text-primary underline underline-offset-4',
  'decoration-1 cursor-pointer rounded-sm [overflow-wrap:anywhere] aria-pressed:decoration-[3px]',
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-secondary',
].join(' ')
const ACTION_DELETE = `${ACTION} bg-surface-container text-error enabled:active:bg-on-error enabled:active:text-error`

// Показывает одну трату строкой: значок, категория и комментарий, сумма и кнопки; amount — сумма в тиынах
function SpendCard({ category, color, amount, date, comment, disabled, onRepeat, onEdit, onDelete, activeTag, onTag }) {
  return (
    <li className="grid grid-cols-[32px_minmax(0,1fr)_auto] sm:grid-cols-[32px_minmax(0,1fr)_auto_auto] items-center gap-x-4 gap-y-1 py-2 border-b border-outline-variant last:border-0">
      <CategoryIcon category={category} color={color} small />
      <div className="min-w-0 flex flex-wrap items-center gap-x-2 min-h-11 text-body">
        <span className="min-w-0 font-medium [overflow-wrap:anywhere]">{categoryName(category)}</span>
        <time className="sr-only" dateTime={date}>{formatDate(date)}</time>
        {comment ? (
          <p title={comment} className="m-0 min-w-0 text-on-surface-variant [overflow-wrap:anywhere] whitespace-pre-wrap line-clamp-1">
            {splitComment(comment).map((part, index) => (part.tag ? (
              <button
                key={index}
                type="button"
                aria-pressed={part.tag === activeTag}
                aria-label={`Показать траты с меткой #${part.tag}`}
                onClick={() => onTag(part.tag)}
                className={TAG_LINK}
              >
                {part.text}
              </button>
            ) : (
              <Fragment key={index}>{part.text}</Fragment>
            )))}
          </p>
        ) : null}
      </div>
      <strong className="min-w-0 text-title-small font-bold text-right [overflow-wrap:anywhere] tabular-nums">
        {formatTotal(amount).replace(/ /g, '\u00a0')}
      </strong>
      <div className="col-span-full sm:col-span-1 grid grid-cols-3 sm:flex gap-1">
        <button type="button" disabled={disabled} onClick={onRepeat} className={ACTION_USUAL}>Повторить</button>
        <button type="button" disabled={disabled} onClick={onEdit} className={ACTION_USUAL}>Изменить</button>
        <button type="button" disabled={disabled} onClick={onDelete} className={ACTION_DELETE}>Удалить</button>
      </div>
    </li>
  )
}

export default SpendCard
