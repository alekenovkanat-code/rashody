import { useState } from 'react'
import { BUTTON_PRIMARY, CARD, FIELD, LABEL } from '../lib/classes.js'
import { formatMonth } from '../lib/dates.js'

// Показывает раздел «Отчёт»: итоги месяца и текст для копирования
function ReportSection({ hidden, month, report }) {
  const [isOpen, setIsOpen] = useState(true)
  const [copyStatus, setCopyStatus] = useState('')

  // Копирует текст отчёта в буфер обмена
  async function copyReport() {
    try {
      await navigator.clipboard.writeText(report.text)
      setCopyStatus('Отчёт скопирован.')
    } catch {
      setCopyStatus('Не удалось скопировать. Выделите текст отчёта и скопируйте вручную.')
    }
  }

  return (
    <section id="report-section" hidden={hidden} className={CARD} aria-labelledby="report-title">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <h2 id="report-title" className="m-0 text-title font-semibold">Отчёт за месяц</h2>
        <button
          id="toggle-report"
          type="button"
          aria-expanded={isOpen}
          aria-controls="report-content"
          onClick={() => setIsOpen(!isOpen)}
          className="min-h-11 min-w-11 px-4 py-2 rounded-sm border border-solid border-outline bg-surface-container-high text-on-surface text-body font-semibold cursor-pointer hover:bg-primary-container hover:text-on-primary-container focus-visible:outline-2 focus-visible:outline-secondary focus-visible:outline-offset-2"
        >
          {isOpen ? 'Свернуть' : 'Развернуть'}
        </button>
      </div>
      <div id="report-content" hidden={!isOpen} className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        <div className="min-w-0 p-4 rounded-lg bg-surface border border-outline-variant">
          <p id="report-month" className="text-body text-on-surface-variant mt-0 mb-2 capitalize">{formatMonth(month)}</p>
          <p
            id="report-total"
            className="text-headline font-bold my-2 tabular-nums [overflow-wrap:anywhere]"
            aria-live="polite"
          >
            {report.total}
          </p>
          <h3 className="text-body font-semibold mt-4 mb-0">Самые затратные категории</h3>
          <p
            id="report-empty"
            hidden={report.topCategories.length > 0}
            className="bg-surface-container-high rounded-lg p-4 text-on-surface-variant text-body mt-4 mb-0"
          >
            Расходов нет.
          </p>
          <ol id="report-categories" className="list-none m-0 p-0">
            {report.topCategories.map((text) => (
              <li key={text} className="py-2 border-b border-outline-variant last:border-0 text-body font-medium [overflow-wrap:anywhere]">{text}</li>
            ))}
          </ol>
          <p
            id="report-comparison"
            className="bg-surface-container-high rounded-lg p-4 text-body mt-4 mb-0 [overflow-wrap:anywhere]"
            aria-live="polite"
          >
            {report.comparison}
          </p>
        </div>
        <div className="min-w-0">
          <label htmlFor="report-text" className={LABEL}>Текст отчёта</label>
          <textarea
            id="report-text"
            rows={8}
            readOnly
            value={report.text}
            className={`${FIELD} px-4 py-2 resize-none field-sizing-content`}
          />
          <button id="copy-report" type="button" onClick={copyReport} className={`${BUTTON_PRIMARY} block w-full sm:w-auto mt-4 text-body`}>
            Скопировать отчёт
          </button>
          <p id="report-copy-status" role="status" className="mt-2 mb-0 text-body empty:hidden">{copyStatus}</p>
        </div>
      </div>
    </section>
  )
}

export default ReportSection
