import CategoryTotals from './CategoryTotals.jsx'
import DailyChart from './DailyChart.jsx'
import Greeting from './Greeting.jsx'
import MonthIndicators from './MonthIndicators.jsx'

const PANEL_CLASS = 'min-w-0 rounded-lg border border-outline-variant bg-surface-container p-4 sm:p-6'

// Показывает раздел «Обзор»
function OverviewSection({ hidden, summary, budgetReadable }) {
  return (
    <section id="overview" aria-label="Обзор месяца" hidden={hidden}>
      <MonthIndicators summary={summary} budgetReadable={budgetReadable} />
      <div className="grid grid-cols-1 lg:grid-cols-3 items-start gap-4">
        <section className={`${PANEL_CLASS} col-span-full lg:col-span-2 min-h-0`} aria-labelledby="daily-title">
          <div className="flex justify-between items-start gap-4 mb-4">
            <div>
              <h2 id="daily-title" className="mt-0 mb-2 text-title font-semibold">Расходы по дням</h2>
              <p className="text-on-surface-variant text-label m-0">По дням выбранного месяца</p>
            </div>
            <span className="text-caption text-on-surface-variant whitespace-nowrap pt-0 max-[520px]:hidden">
              <i className="inline-block w-4 h-0.5 bg-chart-line align-middle mr-2" />
              {' '}Расходы
            </span>
          </div>
          <DailyChart daily={summary.daily} count={summary.monthExpenses.length} hidden={hidden} />
        </section>
        <section className={`${PANEL_CLASS} col-span-full lg:col-span-1 min-h-0`} aria-labelledby="category-title">
          <div className="flex justify-between items-start gap-4 mb-4">
            <div>
              <h2 id="category-title" className="mt-0 mb-2 text-title font-semibold">На что потрачено</h2>
              <p className="text-on-surface-variant text-label m-0">Категории за выбранный месяц</p>
            </div>
          </div>
          <CategoryTotals categories={summary.categories} total={summary.total} />
        </section>
      </div>
      <Greeting />
    </section>
  )
}

export default OverviewSection
