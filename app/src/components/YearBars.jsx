import { formatTotal } from '../lib/money.js'
import { monthName, monthShort } from '../lib/yearReport.js'

// Считает длину полосы в процентах от самого дорогого месяца
function barWidth(total, maxTotal) {
  if (total === 0n || maxTotal === 0n) return 0
  return Math.max(Math.round((Number(total) * 100) / Number(maxTotal)), 4)
}

// Показывает полосы трат по 12 месяцам и самый дорогой и экономный месяц
function YearBars({ report }) {
  return (
    <div className="min-w-0">
      <h3 className="text-body font-semibold mt-0 mb-2">По месяцам</h3>
      <ol id="year-bars" className="list-none m-0 p-0 grid grid-cols-[2.5rem_minmax(0,1fr)_auto] gap-x-2 gap-y-1">
        {report.months.map((item) => {
          const isPeak = report.priciest !== null && item.month === report.priciest.month
          return (
            <li key={item.month} aria-label={`${monthName(item.month)}: ${formatTotal(item.total)}`} className="col-span-3 grid grid-cols-subgrid items-center min-h-6 text-label">
              <span aria-hidden="true" className="text-on-surface-variant">{monthShort(item.month)}</span>
              <span aria-hidden="true" className="h-3 rounded-full bg-surface-container-high overflow-hidden">
                <span
                  data-month={item.month}
                  style={{ width: `${barWidth(item.total, report.maxTotal)}%` }}
                  className={`block h-full rounded-full ${isPeak ? 'bg-chart-line' : 'bg-outline'}`}
                />
              </span>
              <span aria-hidden="true" className={`tabular-nums whitespace-nowrap text-right ${item.total === 0n ? 'text-on-surface-variant' : 'font-semibold'}`}>
                {formatTotal(item.total)}
              </span>
            </li>
          )
        })}
      </ol>
      {report.priciest !== null && (
        <dl id="year-extremes" className="mt-4 mb-0 text-body grid gap-2">
          <div className="flex flex-wrap justify-between gap-x-4">
            <dt className="text-on-surface-variant">Самый дорогой месяц</dt>
            <dd id="year-priciest" className="m-0 font-semibold first-letter:uppercase">{`${monthName(report.priciest.month)} — ${formatTotal(report.priciest.total)}`}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-x-4">
            <dt className="text-on-surface-variant">Самый экономный месяц</dt>
            <dd id="year-cheapest" className="m-0 font-semibold first-letter:uppercase">{`${monthName(report.cheapest.month)} — ${formatTotal(report.cheapest.total)}`}</dd>
          </div>
        </dl>
      )}
    </div>
  )
}

export default YearBars
