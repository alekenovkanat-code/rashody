import { categoryName } from '../lib/constants.js'
import { formatNumber, formatTotal } from '../lib/money.js'

// Показывает категорию цветным блоком и открывает её траты
function CategoryBlock({ block, onOpen }) {
  const { category, amount, share, color } = block
  const name = category === null ? 'Остальные' : categoryName(category)
  return (
    <a
      href="#history-section"
      onClick={(event) => {
        event.preventDefault()
        onOpen(category ?? '')
      }}
      style={{ '--block-color': color, '--share': share, flexGrow: Math.max(share, 0.1) * 10 }}
      className={`category-block min-w-0 lg:min-w-28 basis-auto lg:basis-0 min-h-[calc(64px+var(--share)*0.48px)] lg:min-h-auto px-4 py-2 rounded-xl flex flex-col bg-[var(--block-color)] text-on-block no-underline hover:brightness-95 focus-visible:outline-3 focus-visible:outline-secondary focus-visible:outline-offset-2 ${share >= 50 ? 'col-span-2' : ''}`}
    >
      {/* Высота текста задаёт наименьшую высоту блока; длинное название — не больше двух строк, полное — в подсказке */}
      <span className="flex-auto flex flex-col justify-between gap-1">
        <span className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-body font-semibold">
          <span title={name} className="min-w-0 [overflow-wrap:anywhere] line-clamp-2">{name}</span>
          <span className="tabular-nums whitespace-nowrap">{share === 0 ? '<0,1%' : `${formatNumber(share)}%`}</span>
        </span>
        <span className={`${share >= 30 ? 'text-title lg:text-headline' : 'text-title'} leading-none font-bold tracking-[-0.03em] tabular-nums [overflow-wrap:anywhere]`}>
          {formatTotal(amount)}
        </span>
      </span>
    </a>
  )
}

export default CategoryBlock
