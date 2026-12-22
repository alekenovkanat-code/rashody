import CategoryIcon from './CategoryIcon.jsx'
import { getCategoryColor } from '../lib/colors.js'
import { categoryName } from '../lib/constants.js'
import { formatDate } from '../lib/dates.js'
import { formatTotal } from '../lib/money.js'

// Показывает пять последних трат выбранного месяца без действий редактирования.
function RecentExpenses({ expenses, categories }) {
  // Новые записи хранятся первыми, поэтому внутри одного дня порядок не меняется
  const recent = [...expenses].sort((first, second) => second.date.localeCompare(first.date)).slice(0, 5)

  return (
    <section className="min-w-0 p-4 rounded-xl bg-surface-container" aria-labelledby="recent-title">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2 id="recent-title" className="m-0 text-title-small font-semibold">Последние траты</h2>
        <a href="#history-section" className="min-h-11 inline-flex items-center text-body text-secondary no-underline rounded-sm focus-visible:outline-2 focus-visible:outline-secondary">Все траты →</a>
      </div>
      {recent.length === 0 ? <p className="text-body text-on-surface-variant py-4 m-0">Здесь появятся ваши покупки за месяц.</p> : null}
      <ul className="list-none m-0 p-0">
        {recent.map((expense, index) => (
          <li key={index} className="flex items-center gap-2 py-2 border-b border-outline-variant last:border-0">
            <CategoryIcon category={expense.category} color={getCategoryColor(expense.category, categories)} small />
            <div className="min-w-0 flex-1">
              <p className="m-0 text-body font-medium [overflow-wrap:anywhere] line-clamp-1">{expense.comment || categoryName(expense.category)}</p>
              <p className="m-0 text-caption text-on-surface-variant [overflow-wrap:anywhere]">
                {expense.comment ? `${categoryName(expense.category)}, ` : ''}
                <time dateTime={expense.date}>{formatDate(expense.date)}</time>
              </p>
            </div>
            <strong className="min-w-0 max-w-[50%] text-body font-semibold tabular-nums [overflow-wrap:anywhere] text-right">{formatTotal(expense.minor)}</strong>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default RecentExpenses
