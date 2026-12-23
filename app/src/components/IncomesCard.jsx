import { useState } from 'react'
import { BUTTON_PRIMARY, BUTTON_SECONDARY, CARD } from '../lib/classes.js'
import { incomesTotal, monthIncomes } from '../lib/incomes.js'
import { formatTotal } from '../lib/money.js'
import IncomeForm from './IncomeForm.jsx'
import IncomeItem from './IncomeItem.jsx'

// Показывает доходы выбранного месяца, их итог, удаление с отменой и форму «+ Доход»
function IncomesCard({ hidden, month, today, incomes, readable, status, canUndo, onAdd, onOpen, onDelete, onUndo }) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const shown = monthIncomes(incomes, month)

  // Раскрывает форму и ставит курсор в сумму
  function openForm() {
    onOpen()
    setIsFormOpen(true)
    requestAnimationFrame(() => document.getElementById('income-card-amount')?.focus())
  }

  // Удаляет доход и ставит курсор на «Отменить удаление»: кнопка «Удалить» исчезла вместе со строкой
  function handleDelete(id) {
    onDelete(id)
    requestAnimationFrame(() => document.getElementById('income-undo')?.focus())
  }

  // Сворачивает форму и возвращает курсор на кнопку «+ Доход»
  function closeForm() {
    setIsFormOpen(false)
    requestAnimationFrame(() => document.getElementById('income-card-open')?.focus())
  }

  return (
    <section id="incomes-section" hidden={hidden} aria-labelledby="incomes-title" className={CARD}>
      <h2 id="incomes-title" className="mt-0 mb-1 text-title-small font-semibold">Доходы</h2>
      {!readable ? (
        <p id="incomes-error" className="text-error text-body m-0 mb-2" role="alert">
          Не удалось прочитать доходы. Они не показаны, а добавление отключено, чтобы ничего не стереть.
        </p>
      ) : null}
      {readable ? (
        <p id="incomes-total" className="mt-0 mb-2 text-body font-semibold tabular-nums">
          {`Доходы за месяц: ${formatTotal(incomesTotal(shown))}`}
        </p>
      ) : null}
      {shown.length > 0 ? (
        <ul id="incomes-list" className="list-none m-0 mb-2 p-0 grid grid-cols-1 gap-2">
          {shown.map((item, index) => (
            <IncomeItem key={item.id} item={item} index={index} onDelete={handleDelete} />
          ))}
        </ul>
      ) : null}
      {readable && shown.length === 0 ? <p id="incomes-empty" className="text-body mt-0 mb-2">В этом месяце доходов пока нет.</p> : null}
      {readable ? (
        <>
          <button
            id="income-card-open"
            type="button"
            hidden={isFormOpen}
            aria-controls="income-card-form"
            onClick={openForm}
            className={`${BUTTON_PRIMARY} w-full sm:w-auto text-body`}
          >
            + Доход
          </button>
          <IncomeForm idPrefix="income-card" open={isFormOpen} today={today} onSave={onAdd} onClose={closeForm} />
        </>
      ) : null}
      <div className={`flex flex-wrap items-center gap-x-4 gap-y-2${status || canUndo ? ' mt-2' : ''}`}>
        <p id="incomes-status" role="status" className="m-0 text-body text-on-surface-variant [overflow-wrap:anywhere] empty:hidden">{status}</p>
        {canUndo ? (
          <button id="income-undo" type="button" onClick={onUndo} className={`${BUTTON_SECONDARY} text-body`}>Отменить удаление</button>
        ) : null}
      </div>
    </section>
  )
}

export default IncomesCard
