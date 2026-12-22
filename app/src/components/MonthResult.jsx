import { useState } from 'react'
import { BUTTON_PRIMARY, BUTTON_SECONDARY, CARD } from '../lib/classes.js'
import { categoryName } from '../lib/constants.js'
import { formatMonthIn, formatMonthOf } from '../lib/dates.js'
import { formatTotal } from '../lib/money.js'

// Какой месяц пользователь скрыл; отдельный ключ, в резервную копию не попадает
const SUMMARY_KEY = 'rashody.summary.v1'

// Читает, итоги какого месяца скрыты; без хранилища — ничего не скрыто
function readHiddenMonth() {
  try {
    return localStorage.getItem(SUMMARY_KEY) ?? ''
  } catch {
    return ''
  }
}

// Возвращает фразу о сравнении с позапрошлым месяцем
function getComparisonText({ month, difference }) {
  if (difference === 0n) return `Столько же, сколько в ${formatMonthIn(month)}.`
  const isMore = difference > 0n
  return `На ${formatTotal(isMore ? difference : -difference)} ${isMore ? 'больше' : 'меньше'}, чем в ${formatMonthIn(month)}.`
}

// Показывает в начале месяца итоги прошлого: сумму, главную категорию, сравнение и бюджет
function MonthResult({ result, budgetReadable, onReportOpen }) {
  const [hiddenMonth, setHiddenMonth] = useState(readHiddenMonth)

  // Прячет карточку до следующего месяца
  function hide() {
    setHiddenMonth(result.month)
    try {
      localStorage.setItem(SUMMARY_KEY, result.month)
    } catch {
      // Хранилище недоступно: карточка скрыта до перезагрузки страницы
    }
  }

  if (!result || hiddenMonth === result.month) return null
  const { month, total, top, comparison, balance } = result
  const showBudget = budgetReadable && balance !== null

  return (
    <section id="month-result" className={`${CARD} mb-4 sm:mb-6`} aria-labelledby="month-result-title">
      <h2 id="month-result-title" className="mt-0 mb-2 text-title-small font-semibold">{`Итоги ${formatMonthOf(month)}`}</h2>
      <p id="month-result-total" className="mt-0 mb-2 text-headline font-bold leading-tight tabular-nums [overflow-wrap:anywhere]">
        {formatTotal(total)}
      </p>
      <p className="mt-0 mb-1 text-body [overflow-wrap:anywhere] tabular-nums">
        {`Больше всего — ${categoryName(top.category)}, ${formatTotal(top.amount)} (${top.share}%).`}
      </p>
      {comparison ? (
        <p id="month-result-comparison" className="mt-0 mb-1 text-body [overflow-wrap:anywhere] tabular-nums">{getComparisonText(comparison)}</p>
      ) : null}
      {showBudget ? (
        <p id="month-result-budget" className={`mt-0 mb-1 text-body font-semibold [overflow-wrap:anywhere] tabular-nums ${balance < 0n ? 'text-error' : ''}`}>
          {balance < 0n ? `Перерасход ${formatTotal(-balance)}.` : 'Уложились в бюджет.'}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2 mt-4">
        <button id="month-result-report" type="button" onClick={() => onReportOpen(month)} className={`${BUTTON_PRIMARY} text-body`}>
          Открыть отчёт
        </button>
        <button id="month-result-hide" type="button" onClick={hide} className={`${BUTTON_SECONDARY} text-body`}>
          Скрыть
        </button>
      </div>
    </section>
  )
}

export default MonthResult
