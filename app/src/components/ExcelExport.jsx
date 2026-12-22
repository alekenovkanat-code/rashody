import { useState } from 'react'
import { BUTTON_SECONDARY } from '../lib/classes.js'
import { buildCsv, expensesOfPeriod } from '../lib/csv.js'
import { formatMonth } from '../lib/dates.js'
import { downloadFile } from '../lib/download.js'

// Скачивает траты месяца или года таблицей CSV для Excel
function ExcelExport({ expenses, month }) {
  const [range, setRange] = useState('month')
  const [status, setStatus] = useState('')
  const year = month.slice(0, 4)
  const choices = [
    { value: 'month', label: `Выбранный месяц: ${formatMonth(month)}` },
    { value: 'year', label: `Весь ${year} год` },
  ]

  // Собирает файл за выбранный период или показывает, что трат нет
  function download() {
    const period = range === 'year' ? year : month
    const periodExpenses = expensesOfPeriod(expenses, period)
    if (!periodExpenses.length) {
      setStatus('За этот период трат нет.')
      return
    }
    const fileName = `rashody-${period}.csv`
    downloadFile(buildCsv(periodExpenses), fileName, 'text/csv;charset=utf-8')
    setStatus(`Файл ${fileName} скачан.`)
  }

  return (
    <div id="excel-export" className="mt-4 pt-2 border-t border-outline-variant">
      <h3 className="mt-0 mb-2 text-body font-semibold">Таблица для Excel</h3>
      <p className="text-on-surface-variant text-body mt-0 mb-2">
        Для подсчётов в Excel или Google Таблицах. Восстановить данные из таблицы нельзя — для этого есть «Скачать копию».
      </p>
      <div className="flex flex-wrap items-center gap-x-4">
      <fieldset className="m-0 p-0 border-0 min-w-0 flex flex-wrap gap-x-4">
        <legend className="sr-only">Период таблицы</legend>
        {choices.map((choice) => (
          <label key={choice.value} className="flex items-center gap-2 min-h-11 text-body cursor-pointer">
            <input
              id={`csv-range-${choice.value}`}
              type="radio"
              name="csv-range"
              value={choice.value}
              checked={range === choice.value}
              onChange={() => {
                setRange(choice.value)
                setStatus('')
              }}
              className="w-5 h-5 m-0 accent-primary cursor-pointer"
            />
            {choice.label}
          </label>
        ))}
      </fieldset>
      <button id="export-csv" type="button" onClick={download} className={`${BUTTON_SECONDARY} w-full sm:w-auto text-body`}>
        Скачать для Excel
      </button>
      </div>
      <p id="csv-status" role="status" className="mt-2 mb-0 text-body text-on-surface-variant [overflow-wrap:anywhere] empty:hidden">{status}</p>
    </div>
  )
}

export default ExcelExport
