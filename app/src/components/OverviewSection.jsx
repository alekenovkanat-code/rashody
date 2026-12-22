import CategoryBlocks from './CategoryBlocks.jsx'
import DailyChart from './DailyChart.jsx'
import DebtsSummary from './DebtsSummary.jsx'
import Greeting from './Greeting.jsx'
import MonthIndicators from './MonthIndicators.jsx'
import MonthResult from './MonthResult.jsx'
import MonthlyExpenses from './MonthlyExpenses.jsx'
import RecentExpenses from './RecentExpenses.jsx'
import { getMonthResult } from '../lib/insights.js'

const PANEL_CLASS = 'min-w-0 rounded-xl bg-surface-container p-4 sm:p-6'

// Показывает раздел «Обзор»
function OverviewSection({ hidden, month, today, expenses, budgets, summary, budgetReadable, debts, subscriptions, onCategoryOpen, onExpenseAdd, onReportOpen }) {
  const isCurrent = month === today.slice(0, 7)
  return (
    <section id="overview" aria-label="Обзор месяца" hidden={hidden}>
      {isCurrent ? <MonthResult result={getMonthResult(expenses, budgets, today)} budgetReadable={budgetReadable} onReportOpen={onReportOpen} /> : null}
      {isCurrent ? <MonthlyExpenses expenses={expenses} subscriptions={subscriptions} today={today} onAdd={onExpenseAdd} /> : null}
      <MonthIndicators month={month} today={today} expenses={expenses} summary={summary} budgetReadable={budgetReadable} />
      <DebtsSummary debts={debts} />
      <CategoryBlocks categories={summary.categories} total={summary.total} onOpen={onCategoryOpen} />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        <RecentExpenses expenses={summary.monthExpenses} categories={summary.categories.map((item) => item.category)} />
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
      </div>
      <Greeting />
    </section>
  )
}

export default OverviewSection
