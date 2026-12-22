import { BUTTON_SECONDARY } from '../lib/classes.js'
import { formatMonthTo } from '../lib/dates.js'
import { formatTotal } from '../lib/money.js'

// Показывает одну цель копилки: название, сумму, срок и кнопку удаления
function GoalItem({ goal, onDelete }) {
  return (
    <li className="min-w-0 flex items-center justify-between gap-4 p-4 rounded-lg bg-surface">
      <div className="min-w-0 flex-1">
        <h3 className="m-0 text-title-small font-semibold [overflow-wrap:anywhere]">{goal.name}</h3>
        <p className="mt-1 mb-0 text-body text-on-surface-variant tabular-nums [overflow-wrap:anywhere]">
          {`${formatTotal(goal.minor)} к ${formatMonthTo(goal.deadline)}`}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onDelete(goal.id)}
        aria-label={`Удалить цель «${goal.name}»`}
        className={`${BUTTON_SECONDARY} shrink-0 text-body`}
      >
        Удалить
      </button>
    </li>
  )
}

export default GoalItem
