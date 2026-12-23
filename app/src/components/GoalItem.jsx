import { useState } from 'react'
import { BUTTON_SECONDARY } from '../lib/classes.js'
import { formatMonthOf, formatMonthTo } from '../lib/dates.js'
import { getGoalPlan } from '../lib/goals.js'
import { formatTotal } from '../lib/money.js'
import GoalMoveForm from './GoalMoveForm.jsx'

// Форматирует сумму с неразрывными пробелами, чтобы на телефоне она не рвалась на две строки
function money(minor) {
  return formatTotal(minor).replace(/ /g, '\u00a0')
}

// Возвращает строку плана: сколько осталось и сколько откладывать в месяц
function getPlanText(plan, deadline) {
  if (plan.done) return 'Цель собрана'
  if (plan.months === 0) return `Срок прошёл, осталось собрать ${money(plan.remaining)}`
  const until = `${formatMonthOf(deadline)} ${Number(deadline.slice(0, 4))}`
  return `Осталось ${money(plan.remaining)} — это ${money(plan.perMonth)} в месяц до ${until}`
}

// Возвращает оценку темпа: успевает ли человек к сроку, если откладывать как сейчас
function getPaceText(plan) {
  if (plan.onTrack) return 'Успеваете'
  return `Не успеваете: нужно ${money(plan.perMonth)} в месяц, сейчас откладываете около ${money(plan.pace)}`
}

// Показывает одну цель копилки: сумму, полосу, план, пополнение и удаление
function GoalItem({ goal, index, currentMonth, onMove, onDelete }) {
  // Какая форма открыта: deposit — «Отложить», withdraw — «Взять», null — никакая
  const [kind, setKind] = useState(null)
  const plan = getGoalPlan(goal, currentMonth)
  const id = `goal-${index}`

  // Закрывает форму суммы и возвращает курсор на кнопку, с которой её открыли
  function closeForm(focusId) {
    setKind(null)
    requestAnimationFrame(() => document.getElementById(focusId)?.focus())
  }

  // Сохраняет сумму; после успеха закрывает форму
  function saveMove(minor) {
    if (!onMove(goal.id, minor)) return false
    closeForm(`${id}-${minor > 0 ? 'deposit' : 'withdraw'}`)
    return true
  }

  return (
    <li id={id} className="min-w-0 px-4 py-2 rounded-lg bg-surface">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-title-small font-semibold [overflow-wrap:anywhere]">{goal.name}</h3>
          <p className="mt-1 mb-0 text-body text-on-surface-variant tabular-nums [overflow-wrap:anywhere]">
            {`${money(goal.minor)} к ${formatMonthTo(goal.deadline)}`}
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
      </div>
      <p id={`${id}-saved`} className="mt-2 mb-1 text-body font-semibold tabular-nums [overflow-wrap:anywhere]">
        {`Отложено ${money(plan.saved)} из ${money(goal.minor)}`}
      </p>
      <div className="h-2 rounded-full overflow-hidden bg-surface-container-high" aria-hidden="true">
        <div className="h-full w-[var(--share)] rounded-full bg-on-surface" style={{ '--share': `${plan.share}%` }} />
      </div>
      <p id={`${id}-plan`} className="mt-1 mb-0 text-body text-on-surface-variant tabular-nums [overflow-wrap:anywhere]">
        {getPlanText(plan, goal.deadline)}
      </p>
      {plan.pace !== null ? (
        <p id={`${id}-pace`} className={`mt-1 mb-0 text-body font-semibold tabular-nums [overflow-wrap:anywhere] ${plan.onTrack ? '' : 'text-error'}`}>
          {getPaceText(plan)}
        </p>
      ) : null}
      {kind === null ? (
        <div className="flex flex-wrap gap-2 mt-2">
          <button id={`${id}-deposit`} type="button" disabled={plan.remaining === 0} onClick={() => setKind('deposit')} className={`${BUTTON_SECONDARY} text-body`}>
            Отложить
          </button>
          <button
            id={`${id}-withdraw`}
            type="button"
            disabled={plan.saved === 0}
            onClick={() => setKind('withdraw')}
            className={`${BUTTON_SECONDARY} text-body`}
          >
            Взять
          </button>
        </div>
      ) : (
        <GoalMoveForm
          id={`${id}-move`}
          kind={kind}
          saved={plan.saved}
          remaining={plan.remaining}
          onSave={saveMove}
          onClose={() => closeForm(`${id}-${kind}`)}
        />
      )}
    </li>
  )
}

export default GoalItem
