import { CARD } from '../lib/classes.js'
import CategoryTotals from './CategoryTotals.jsx'
import DailyChart from './DailyChart.jsx'
import Greeting from './Greeting.jsx'
import MonthIndicators from './MonthIndicators.jsx'

// Показывает раздел «Обзор»
function OverviewSection({ hidden, summary, budgetReadable }) {
  return (
    <section id="overview" aria-label="Обзор месяца" hidden={hidden}>
      <Greeting />
      <MonthIndicators summary={summary} budgetReadable={budgetReadable} />
      <div className="grid grid-cols-1 lg:grid-cols-3 items-start gap-4">
        <section className={`${CARD} col-span-full lg:col-span-2 min-h-0`} aria-labelledby="daily-title">
          <div className="flex justify-between items-start gap-4 mb-4">
            <div>
              <h2 id="daily-title" className="mt-0 mb-2 text-title font-semibold">Динамика расходов</h2>
              <p className="text-on-surface-variant text-label m-0">По дням выбранного месяца</p>
            </div>
            <span className="text-caption text-on-surface-variant whitespace-nowrap pt-0 max-[520px]:hidden">
              <i className="inline-block w-4 h-0.5 bg-chart-line align-middle mr-2" />
              {' '}Расходы
            </span>
          </div>
          <DailyChart daily={summary.daily} count={summary.monthExpenses.length} hidden={hidden} />
        </section>
        <section className={`${CARD} col-span-full lg:col-span-1 min-h-0`} aria-labelledby="category-title">
          <div className="flex justify-between items-start gap-4 mb-4">
            <div>
              <h2 id="category-title" className="mt-0 mb-2 text-title font-semibold">Структура расходов</h2>
              <p className="text-on-surface-variant text-label m-0">Сумма и доля категории</p>
            </div>
          </div>
          <CategoryTotals categories={summary.categories} total={summary.total} />
        </section>
      </div>
    </section>
  )
}

export default OverviewSection
