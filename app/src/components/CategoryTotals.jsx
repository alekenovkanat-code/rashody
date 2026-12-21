import { categoryName } from '../lib/constants.js'
import { formatNumber, formatTotal } from '../lib/money.js'
import CategoryIcon from './CategoryIcon.jsx'

const COLORS = {
  Еда: 'var(--color-category-food)',
  Транспорт: 'var(--color-category-transport)',
  Жилье: 'var(--color-category-home)',
  Другое: 'var(--color-category-other)',
}

// Возвращает долю категории в процентах с одним знаком после запятой
function getShare(amount, total) {
  return total > 0n ? Number((amount * 1000n) / total) / 10 : 0
}

// Показывает сумму и долю каждой категории
function CategoryTotals({ categories, total }) {
  return (
    <dl id="category-totals" aria-live="polite" className="m-0">
      {categories.map(({ category, amount }) => (
        <div
          key={category}
          className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-4 gap-y-2 py-2 border-b border-outline-variant last:border-0"
        >
          <dt className="min-w-0 flex items-center gap-2 text-body font-medium text-on-surface [overflow-wrap:anywhere]">
            <CategoryIcon category={category} />
            <span className="min-w-0">{categoryName(category)}</span>
          </dt>
          <dd className="min-w-0 m-0 text-body font-semibold text-right [overflow-wrap:anywhere] tabular-nums">
            {formatTotal(amount)}
            <span className="block mt-1 text-on-surface-variant font-normal text-caption">{`${formatNumber(getShare(amount, total))}%`}</span>
          </dd>
          <div className="col-span-full h-2 bg-surface-container-high rounded-full overflow-hidden" aria-hidden="true">
            <span
              className="h-full block w-[var(--share)] bg-[var(--category-color)] rounded-full"
              style={{ '--share': `${getShare(amount, total)}%`, '--category-color': Object.hasOwn(COLORS, category) ? COLORS[category] : COLORS.Другое }}
            />
          </div>
        </div>
      ))}
    </dl>
  )
}

export default CategoryTotals
