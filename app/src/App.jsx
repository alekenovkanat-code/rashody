import { useState } from 'react'
import BackupCard from './components/BackupCard.jsx'
import BudgetSection from './components/BudgetSection.jsx'
import ExpenseForm from './components/ExpenseForm.jsx'
import ExpenseHistory from './components/ExpenseHistory.jsx'
import ExpensesSection from './components/ExpensesSection.jsx'
import DebtsCard from './components/DebtsCard.jsx'
import SubscriptionsCard from './components/SubscriptionsCard.jsx'
import GoalsCard from './components/GoalsCard.jsx'
import IncomesCard from './components/IncomesCard.jsx'
import Greeting from './components/Greeting.jsx'
import MoreSection from './components/MoreSection.jsx'
import OverviewSection from './components/OverviewSection.jsx'
import PageHeader from './components/PageHeader.jsx'
import QuickEntry from './components/QuickEntry.jsx'
import ReportSection from './components/ReportSection.jsx'
import { buildYearReport } from './lib/yearReport.js'
import SectionNav from './components/SectionNav.jsx'
import { useNavigation } from './hooks/useNavigation.js'
import { useRashody } from './hooks/useRashody.js'
import { useDebts } from './hooks/useDebts.js'
import { useSubscriptions } from './hooks/useSubscriptions.js'
import { useGoals } from './hooks/useGoals.js'
import { useIncomes } from './hooks/useIncomes.js'
import { useTheme } from './hooks/useTheme.js'
import { VIEW_TITLES } from './lib/constants.js'
import { BUTTON_SECONDARY } from './lib/classes.js'
import { formatMonthName } from './lib/dates.js'
import { buildReport, summarizeMonth } from './lib/summary.js'

// Переводит фокус к содержимому, не меняя открытый раздел
function skipToContent(event) {
  event.preventDefault()
  document.getElementById('app-main').focus()
}

// Собирает страницу учёта расходов из разделов
function App() {
  const [showExpenses, setShowExpenses] = useState(true)
  // Открыта ли форма дохода в блоке «На что потратили?»: её открывают «+ Доход» сверху и в «Балансе»
  const [isIncomeOpen, setIsIncomeOpen] = useState(false)
  const { theme, themeStatus, chooseTheme } = useTheme()
  const navigation = useNavigation()
  const rashody = useRashody(navigation)
  const { view } = navigation
  const { data, month } = rashody
  const goals = useGoals(rashody.today)
  const debts = useDebts(rashody.today)
  const subscriptions = useSubscriptions()
  const incomes = useIncomes()
  const summary = summarizeMonth(data.expenses, data.budgets, month, data.categories)

  // Открывает траты одной категории; пустая строка — все категории
  function openCategory(category) {
    rashody.setFilters({ search: '', category, tag: '', scope: 'month' })
    setShowExpenses(true)
    navigation.openHistory()
  }

  // Записывает доход и сообщает, если он ушёл в другой месяц, чем открыт
  function addIncome(draft) {
    return incomes.addIncome(draft, month)
  }

  // Раскрывает форму дохода сверху и ставит курсор в сумму
  function openIncomeForm() {
    incomes.clearStatus()
    setIsIncomeOpen(true)
    requestAnimationFrame(() => document.getElementById('income-quick-amount')?.focus())
  }

  // Сворачивает форму дохода и возвращает курсор на кнопку «+ Доход» сверху
  function closeIncomeForm() {
    setIsIncomeOpen(false)
    requestAnimationFrame(() => document.getElementById('income-quick-open')?.focus())
  }

  // Открывает «Отчёт» за указанный месяц
  function openReport(reportMonth) {
    rashody.changeMonth(reportMonth)
    window.location.hash = '#report-section'
  }

  // Скрытые разделы остаются на странице, чтобы введённое не терялось
  return (
    <>
      <a
        id="skip-link"
        href="#app-main"
        onClick={skipToContent}
        className="fixed -top-20 left-4 p-4 z-50 bg-primary text-on-primary! focus:top-4 focus-visible:outline-secondary! no-underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2"
      >
        К содержимому
      </a>
      <SectionNav view={view} />
      <main
        id="app-main"
        tabIndex={-1}
        className="focus:outline-none min-w-0 px-4 pt-4 sm:px-6 md:pt-6 pb-[calc(96px+env(safe-area-inset-bottom))] md:pb-8"
      >
        <PageHeader
          title={VIEW_TITLES[view]}
          month={month}
          onMonthChange={rashody.changeMonth}
          onMonthMove={rashody.moveMonth}
          theme={theme}
          themeStatus={themeStatus}
          onThemeChoose={chooseTheme}
        />
        <Greeting hidden={view !== 'overview'} />
        <QuickEntry
          hidden={view !== 'overview' && view !== 'expenses'}
          today={rashody.today}
          expenses={data.expenses}
          categories={data.categories}
          added={rashody.quickAdded}
          onAdd={rashody.addQuickExpense}
          canCreateCategory={data.storageReadable && data.budgetReadable}
          onCategoryCreate={rashody.createCategory}
          onUndo={rashody.undoQuickExpense}
          onDetails={rashody.openQuickDetails}
          income={{ readable: incomes.readable, status: incomes.status, open: isIncomeOpen, onAdd: addIncome, onOpen: openIncomeForm, onClose: closeIncomeForm }}
        />
        <OverviewSection
          hidden={view !== 'overview'}
          debts={debts.debts}
          subscriptions={subscriptions.subscriptions}
          incomes={incomes.incomes}
          incomesReadable={incomes.readable}
          onIncomeOpen={openIncomeForm}
          month={month}
          today={rashody.today}
          expenses={data.expenses}
          budgets={data.budgets}
          summary={summary}
          budgetReadable={data.budgetReadable}
          onCategoryOpen={openCategory}
          onExpenseAdd={rashody.addQuickExpense}
          onReportOpen={openReport}
        />
        <ExpensesSection
          hidden={view !== 'expenses'}
          total={summary.total}
          count={summary.monthExpenses.length}
          toggle={(
            <button
              type="button"
              className={`${BUTTON_SECONDARY} text-body`}
              aria-expanded={showExpenses}
              aria-controls="expenses"
              onClick={() => setShowExpenses((visible) => !visible)}
            >
              {showExpenses ? 'Скрыть траты' : 'Показать траты'}
            </button>
          )}
        >
          <ExpenseForm
            categories={data.categories}
            onCategoryAdd={rashody.addCategory}
            draft={rashody.draft}
            errors={rashody.errors}
            isEditing={rashody.editing !== null}
            hidden={!rashody.isFormOpen}
            onChange={rashody.changeDraft}
            onAmountError={rashody.showAmountError}
            onSubmit={rashody.submitExpense}
            onCancel={rashody.cancelEdit}
          />
          <div className={`flex flex-wrap items-center gap-x-4 gap-y-2${rashody.status ? ' mt-2' : ''}`}>
            <p id="status" role="status" className="m-0 min-w-0 text-body text-on-surface-variant [overflow-wrap:anywhere] empty:hidden">
              {rashody.status}
            </p>
            {rashody.savedMonth ? (
              <button id="show-saved-month" type="button" onClick={rashody.showSavedMonth} className={`${BUTTON_SECONDARY} text-body`}>
                {`Показать ${formatMonthName(rashody.savedMonth, rashody.savedMonth.slice(0, 4) !== rashody.today.slice(0, 4))}`}
              </button>
            ) : null}
          </div>
          <div className={`mt-2 ${showExpenses ? '' : '[&_[id=expenses]]:hidden'}`}>
            <ExpenseHistory
              categories={data.categories}
              monthExpenses={summary.monthExpenses}
              allExpenses={data.expenses}
              today={rashody.today}
              filters={rashody.filters}
              onFiltersChange={rashody.setFilters}
              disabled={!data.storageReadable}
              showUndo={rashody.deleted !== null}
              onUndo={rashody.undoDelete}
              onRepeat={rashody.repeatExpense}
              onEdit={rashody.startEdit}
              onDelete={rashody.deleteExpense}
            />
          </div>
        </ExpensesSection>
        <BudgetSection
          hidden={view !== 'budget'}
          month={month}
          summary={summary}
          budgetReadable={data.budgetReadable}
          limitsVersion={rashody.limitsVersion}
          status={rashody.budgetStatus}
          onLimitSave={rashody.saveLimit}
          onCopy={rashody.copyBudget}
        />
        {/* На широком экране цели, долги и подписки стоят рядом, а не друг под другом */}
        <div hidden={view !== 'budget'} className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 mt-4 items-start">
          <IncomesCard
            hidden={view !== 'budget'}
            month={month}
            today={rashody.today}
            incomes={incomes.incomes}
            readable={incomes.readable}
            status={incomes.status}
            canUndo={incomes.canUndo}
            onAdd={addIncome}
            onOpen={incomes.clearStatus}
            onDelete={incomes.deleteIncome}
            onUndo={incomes.undoDelete}
          />
          <GoalsCard
            hidden={view !== 'budget'}
            today={rashody.today}
            goals={goals.goals}
            readable={goals.readable}
            status={goals.status}
            canUndo={goals.canUndo}
            onAdd={goals.addGoal}
            onMove={goals.moveMoney}
            onDelete={goals.deleteGoal}
            onUndo={goals.undoDelete}
          />
          <DebtsCard
            hidden={view !== 'budget'}
            today={rashody.today}
            debts={debts.debts}
            readable={debts.readable}
            status={debts.status}
            canUndo={debts.canUndo}
            onAdd={debts.addDebt}
            onRepay={debts.repay}
            onClose={debts.closeDebt}
            onDelete={debts.deleteDebt}
            onUndo={debts.undoDelete}
          />
          <SubscriptionsCard
            hidden={view !== 'budget'}
            categories={data.categories}
            subscriptions={subscriptions.subscriptions}
            readable={subscriptions.readable}
            status={subscriptions.status}
            canUndo={subscriptions.canUndo}
            onAdd={subscriptions.addSubscription}
            onUpdate={subscriptions.updateSubscription}
            onDelete={subscriptions.deleteSubscription}
            onUndo={subscriptions.undoDelete}
          />
        </div>
        <ReportSection hidden={view !== 'report'} month={month} report={buildReport(data.expenses, summary, month)}
          yearReport={buildYearReport(data.expenses, goals.goals, month.slice(0, 4))}
        />
        <MoreSection hidden={view !== 'more'}>
          <BackupCard
            data={data}
            month={month}
            metaError={rashody.backupMetaError}
            status={rashody.backupStatus}
            pendingImport={rashody.pendingImport}
            onExport={rashody.exportBackup}
            onShare={rashody.shareBackup}
            onFileChoose={rashody.chooseBackupFile}
            onImportConfirm={rashody.confirmImport}
            onImportCancel={rashody.cancelImport}
          />
        </MoreSection>
        <footer className="flex justify-between gap-4 flex-wrap text-on-surface-variant mt-4 pt-4 border-t border-outline-variant text-caption">
          Учет расходов{' '}
          <span>Локальное хранение · Без отправки данных</span>
        </footer>
      </main>
    </>
  )
}

export default App
