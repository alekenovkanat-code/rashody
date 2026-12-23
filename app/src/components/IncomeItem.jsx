import { BUTTON_SECONDARY } from '../lib/classes.js'
import { formatDate } from '../lib/dates.js'
import { formatTotal } from '../lib/money.js'

// Показывает один доход: источник, сумма, дата и кнопка «Удалить»
function IncomeItem({ item, index, onDelete }) {
  const id = `income-${index}`

  return (
    <li id={id} className="min-w-0 px-4 py-2 rounded-lg bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-40">
          <h3 className="m-0 text-title-small font-semibold [overflow-wrap:anywhere]">{item.source}</h3>
          <p id={`${id}-text`} className="mt-1 mb-0 text-body font-semibold tabular-nums">
            {formatTotal(item.minor).replaceAll(' ', '\u00a0')}
            <span className="font-normal text-on-surface-variant">{` · ${formatDate(item.date)}`}</span>
          </p>
        </div>
        <button
          id={`${id}-delete`}
          type="button"
          onClick={() => onDelete(item.id)}
          aria-label={`Удалить доход «${item.source}» ${formatTotal(item.minor)}`}
          className={`${BUTTON_SECONDARY} shrink-0 text-body`}
        >
          Удалить
        </button>
      </div>
    </li>
  )
}

export default IncomeItem
