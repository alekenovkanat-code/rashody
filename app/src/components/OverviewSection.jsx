import CategoryTotals from './CategoryTotals.jsx'
import DailyChart from './DailyChart.jsx'
import Greeting from './Greeting.jsx'
import MonthIndicators from './MonthIndicators.jsx'
import RecentExpenses from './RecentExpenses.jsx'

const PANEL_CLASS = 'min-w-0 rounded-xl bg-surface-container p-4 sm:p-6'

// Показывает раздел «Обзор»
function OverviewSection({ hidden, summary, budgetReadable }) {
  return (
    <section id="overview" aria-label="Обзор месяца" hidden={hidden}>
      <MonthIndicators summary={summary} budgetReadable={budgetReadable} />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6 items-start">
        <section className={PANEL_CLASS} aria-labelledby="category-title">
          <h2 id="category-title" className="mt-0 mb-4 text-title font-semibold">По категориям</h2>
          <CategoryTotals categories={summary.categories} total={summary.total} />
        </section>
        <RecentExpenses expenses={summary.monthExpenses} />
      </div>
      <section className={PANEL_CLASS} aria-labelledby="daily-title">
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
      <Greeting />
    </section>
  )
}

export default OverviewSection
