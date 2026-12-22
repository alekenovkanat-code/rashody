import { BUTTON_PRIMARY } from '../lib/classes.js'
import { formatTotal } from '../lib/money.js'
import { buildYearText, savedText } from '../lib/yearReport.js'
import YearBars from './YearBars.jsx'

// Показывает итоги года: сумма, среднее, месяцы, категории, сравнение и копилка
function YearReport({ report, onCopy }) {
  const isEmpty = report.total === 0n
  return (
    <div id="year-report" className="min-w-0">
    <div className="min-w-0 p-4 rounded-lg bg-surface grid grid-cols-1 xl:grid-cols-2 gap-x-8 gap-y-6 items-start">
    <div className="min-w-0">
      {isEmpty ? (
        <div id="year-empty" className="text-body">
          <p className="mt-0 mb-2 font-semibold">В {report.year} году трат пока нет.</p>
          <p className="m-0 text-on-surface-variant">
            Добавьте их в разделе <a href="#history-section" className="text-primary font-semibold underline underline-offset-4 inline-flex items-center min-h-11">«Траты»</a>.
          </p>
        </div>
      ) : (
        <>
          <p id="year-total" className="text-headline font-bold mt-0 mb-2 tabular-nums [overflow-wrap:anywhere]" aria-live="polite">
            Потрачено за {report.year} год: {formatTotal(report.total)}
          </p>
          <p id="year-average" className="text-body text-on-surface-variant mt-0 mb-0">
            В среднем {formatTotal(report.average)} в месяц
          </p>
          <h3 className="text-body font-semibold mt-4 mb-0">Самые затратные категории</h3>
          <ol id="year-categories" className="list-none m-0 p-0">
            {report.topCategories.map((item) => (
              <li key={item.name} className="flex flex-wrap justify-between gap-x-4 py-2 border-b border-outline-variant last:border-0 text-body font-medium [overflow-wrap:anywhere]">
                <span className="min-w-0">{item.name} — {formatTotal(item.amount)}</span>
                <span className="text-on-surface-variant tabular-nums">{item.share}%</span>
              </li>
            ))}
          </ol>
          {report.comparison && (
            <p id="year-comparison" className="bg-surface-container-high rounded-lg p-4 text-body mt-4 mb-0 [overflow-wrap:anywhere]">
              {report.comparison}
            </p>
          )}
        </>
      )}
      {report.saved !== null && (
        <p id="year-saved" className="bg-surface-container-high rounded-lg p-4 text-body mt-4 mb-0 [overflow-wrap:anywhere]">
          {savedText(report.saved)}
        </p>
      )}
    </div>
    {!isEmpty && <YearBars report={report} />}
    </div>
    {!isEmpty && (
      <button id="copy-year" type="button" onClick={() => onCopy(buildYearText(report))} className={`${BUTTON_PRIMARY} block w-full sm:w-auto mt-4 text-body`}>
        Скопировать итоги года
      </button>
    )}
    </div>
  )
}

export default YearReport
