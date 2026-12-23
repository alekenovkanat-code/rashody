import BalanceCard from './BalanceCard.jsx'
import CategoryBlocks from './CategoryBlocks.jsx'
import DailyChart from './DailyChart.jsx'
import DebtsSummary from './DebtsSummary.jsx'
import MonthIndicators from './MonthIndicators.jsx'
import MonthResult from './MonthResult.jsx'
import MonthlyExpenses from './MonthlyExpenses.jsx'
import RecentExpenses from './RecentExpenses.jsx'
import { getMonthResult } from '../lib/insights.js'

const PANEL_CLASS = 'min-w-0 rounded-xl bg-surface-container p-4'

// Показывает раздел «Обзор»
function OverviewSection({ hidden, month, today, expenses, budgets, summary, budgetReadable, debts, subscriptions, incomes, incomesReadable, onIncomeOpen, onCategoryOpen, onExpenseAdd, onReportOpen }) {
  const isCurrent = month === today.slice(0, 7)
  return (
    <section id="overview" aria-label="Обзор месяца" hidden={hidden}>
      <BalanceCard month={month} incomes={incomes} readable={incomesReadable} expensesTotal={summary.total} onIncomeOpen={onIncomeOpen} />
      {isCurrent ? <MonthResult result={getMonthResult(expenses, budgets, today)} budgetReadable={budgetReadable} onReportOpen={onReportOpen} /> : null}
      {isCurrent ? <MonthlyExpenses expenses={expenses} subscriptions={subscriptions} today={today} onAdd={onExpenseAdd} /> : null}
      <MonthIndicators month={month} today={today} expenses={expenses} summary={summary} budgetReadable={budgetReadable} />
      <DebtsSummary debts={debts} />
      <CategoryBlocks categories={summary.categories} total={summary.total} onOpen={onCategoryOpen} />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
        <RecentExpenses expenses={summary.monthExpenses} categories={summary.categories.map((item) => item.category)} />
        <section className={PANEL_CLASS} aria-labelledby="daily-title">
          <DailyChart daily={summary.daily} expenses={summary.monthExpenses} count={summary.monthExpenses.length} hidden={hidden} month={month} today={today} />
        </section>
      </div>
    </section>
  )
}

export default OverviewSection
