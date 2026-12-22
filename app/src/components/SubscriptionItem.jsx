import { BUTTON_SECONDARY } from '../lib/classes.js'
import { categoryName } from '../lib/constants.js'
import { formatTotal } from '../lib/money.js'

// Показывает одну подписку: сумма, день списания, категория и кнопки
function SubscriptionItem({ item, index, isEditing, onEdit, onDelete }) {
  const id = `subscription-${index}`

  return (
    <li id={id} className={`min-w-0 p-4 rounded-lg bg-surface${isEditing ? ' outline-2 outline-solid outline-primary' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-40">
          <h3 className="m-0 text-title-small font-semibold [overflow-wrap:anywhere]">{item.name}</h3>
          <p id={`${id}-text`} className="mt-1 mb-0 text-body font-semibold tabular-nums">
            {formatTotal(item.minor).replaceAll(' ', '\u00a0')}
          </p>
          <p className="mt-1 mb-0 text-body text-on-surface-variant [overflow-wrap:anywhere]">
            {`${item.day}-го числа · ${categoryName(item.category)}`}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            id={`${id}-edit`}
            type="button"
            onClick={() => onEdit(item)}
            aria-label={`Изменить подписку «${item.name}»`}
            className={`${BUTTON_SECONDARY} text-body`}
          >
            Изменить
          </button>
          <button
            id={`${id}-delete`}
            type="button"
            onClick={() => onDelete(item.id)}
            aria-label={`Удалить подписку «${item.name}»`}
            className={`${BUTTON_SECONDARY} text-body`}
          >
            Удалить
          </button>
        </div>
      </div>
    </li>
  )
}

export default SubscriptionItem
