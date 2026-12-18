import { useState } from 'react'
import BackupCard from './components/BackupCard.jsx'
import BudgetSection from './components/BudgetSection.jsx'
import ExpenseForm from './components/ExpenseForm.jsx'
import ExpenseHistory from './components/ExpenseHistory.jsx'
import ExpensesSection from './components/ExpensesSection.jsx'
import MoreSection from './components/MoreSection.jsx'
import OverviewSection from './components/OverviewSection.jsx'
import PageHeader from './components/PageHeader.jsx'
import QuickAdd from './components/QuickAdd.jsx'
import ReportSection from './components/ReportSection.jsx'
import Sidebar from './components/Sidebar.jsx'
import SpendForm from './components/SpendForm.jsx'
import { useNavigation } from './hooks/useNavigation.js'
import { useRashody } from './hooks/useRashody.js'
import { useTheme } from './hooks/useTheme.js'
import { VIEW_TITLES } from './lib/constants.js'
import { BUTTON_SECONDARY, CARD, ERROR_TEXT } from './lib/classes.js'
import { formatTotal } from './lib/money.js'
import { formatDate, localDate } from './lib/dates.js'
import { buildReport, summarizeMonth } from './lib/summary.js'

const STUDY_KEY = 'rashody.study-spends.v1'

// Читает отдельный учебный список; повреждённые данные не перезаписывает.
function readStudySpends() {
  try {
    const spends = JSON.parse(localStorage.getItem(STUDY_KEY) || '[]')
    if (!Array.isArray(spends) || !spends.every((spend) => spend
      && typeof spend.id === 'string' && typeof spend.category === 'string' && spend.category.trim()
      && Number.isSafeInteger(spend.minor) && spend.minor > 0
      && typeof spend.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(spend.date)
      && typeof spend.comment === 'string')) throw new Error('Invalid study spends')
    return spends
  } catch {
    return null
  }
}

// Переводит фокус к содержимому, не меняя открытый раздел
function skipToContent(event) {
  event.preventDefault()
  document.getElementById('app-main').focus()
}

// Собирает страницу учёта расходов из разделов
function App() {
  const [spends, setSpends] = useState(readStudySpends)
  const [studyError, setStudyError] = useState('')
  const studyTotal = (spends ?? []).reduce((total, spend) => total + BigInt(spend.minor), 0n)

  // Сохраняет сегодняшнюю учебную трату и обновляет список новым массивом.
  function addStudySpend(spend) {
    if (spends === null) return false
    const nextSpends = [...spends, { ...spend, id: crypto.randomUUID(), date: localDate(new Date()) }]
    try {
      localStorage.setItem(STUDY_KEY, JSON.stringify(nextSpends))
      setSpends(nextSpends)
      setStudyError('')
      return true
    } catch {
      setStudyError('Не удалось сохранить трату. Проверьте доступ к хранилищу браузера.')
      return false
    }
  }

  const [showExpenses, setShowExpenses] = useState(true)
  const { theme, themeStatus, chooseTheme } = useTheme()
  const navigation = useNavigation()
  const rashody = useRashody(navigation)
  const { view } = navigation
  const { data, month } = rashody
  const summary = summarizeMonth(data.expenses, data.budgets, month)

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
      <Sidebar view={view} />
      <main
        id="app-main"
        tabIndex={-1}
        className="focus:outline-none min-w-0 ml-0 px-4 py-4 sm:px-6 lg:ml-56 lg:p-6 pb-[calc(152px+env(safe-area-inset-bottom))]! md:pb-20!"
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
        <OverviewSection hidden={view !== 'overview'} summary={summary} budgetReadable={data.budgetReadable} />
        <section hidden={view !== 'expenses'} aria-labelledby="study-title" className={`${CARD} mb-4`}>
          <h2 id="study-title" className="mt-0 mb-4 text-title font-semibold">Учебный список</h2>
          <SpendForm onAdd={addStudySpend} savedCategories={(spends ?? []).map((spend) => spend.category)} />
          <p className={ERROR_TEXT} role="status">{spends === null ? 'Не удалось прочитать учебный список. Сохранённые данные не изменены.' : studyError}</p>
          <p className="my-4 text-title font-semibold tabular-nums [overflow-wrap:anywhere]" aria-live="polite">Итого: {formatTotal(studyTotal)}</p>
          <ul className="m-0 p-0 list-none">
            {(spends ?? []).map((spend) => (
              <li key={spend.id} className="min-w-0 py-2 border-b border-outline-variant last:border-0 [overflow-wrap:anywhere]">
                <div className="flex flex-wrap justify-between gap-2 text-body">
                  <span className="min-w-0 font-medium">{spend.category}</span>
                  <strong className="text-title tabular-nums">{formatTotal(spend.minor)}</strong>
                </div>
                <time dateTime={spend.date} className="text-body text-on-surface-variant">{formatDate(spend.date)}</time>
                {spend.comment ? <p className="mt-2 mb-0 text-body whitespace-pre-wrap">{spend.comment}</p> : null}
              </li>
            ))}
          </ul>
          {spends?.length === 0 ? <p className="text-body text-on-surface-variant">Пока нет трат</p> : null}
        </section>
        <ExpensesSection hidden={view !== 'expenses'} total={summary.total} count={summary.monthExpenses.length}>
          <ExpenseForm
            draft={rashody.draft}
            errors={rashody.errors}
            isEditing={rashody.editing !== null}
            status={rashody.status}
            onChange={rashody.changeDraft}
            onAmountError={rashody.showAmountError}
            onSubmit={rashody.submitExpense}
            onCancel={rashody.cancelEdit}
          />
          <button
            type="button"
            className={`${BUTTON_SECONDARY} my-4 text-body`}
            aria-expanded={showExpenses}
            aria-controls="expenses"
            onClick={() => setShowExpenses((visible) => !visible)}
          >
            {showExpenses ? 'Скрыть траты' : 'Показать траты'}
          </button>
          <div className={showExpenses ? '' : '[&_[id=expenses]]:hidden'}>
            <ExpenseHistory
            monthExpenses={summary.monthExpenses}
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
        <ReportSection hidden={view !== 'report'} month={month} report={buildReport(data.expenses, summary, month)} />
        <MoreSection hidden={view !== 'more'}>
          <BackupCard
            data={data}
            metaError={rashody.backupMetaError}
            status={rashody.backupStatus}
            pendingImport={rashody.pendingImport}
            onExport={rashody.exportBackup}
            onFileChoose={rashody.chooseBackupFile}
            onImportConfirm={rashody.confirmImport}
            onImportCancel={rashody.cancelImport}
          />
        </MoreSection>
        <QuickAdd onClick={navigation.handleQuickAdd} />
        <footer className="flex justify-between gap-4 flex-wrap text-on-surface-variant mt-4 pt-4 border-t border-outline-variant text-caption">
          Учет расходов{' '}
          <span>Локальное хранение · Без отправки данных</span>
        </footer>
      </main>
    </>
  )
}

export default App
