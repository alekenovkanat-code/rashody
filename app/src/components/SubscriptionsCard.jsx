import { useState } from 'react'
import { BUTTON_PRIMARY, BUTTON_SECONDARY, CARD, ERROR_TEXT, FIELD, LABEL, SELECT } from '../lib/classes.js'
import { formatTotal } from '../lib/money.js'
import {
  buildSubscription, isDuplicateSubscription, MAX_SUBSCRIPTION_NAME, monthlyTotal, sortSubscriptions, subscriptionDraftErrors, subscriptionToDraft,
} from '../lib/subscriptions.js'
import CategoryOptions from './CategoryOptions.jsx'
import MoneyInput from './MoneyInput.jsx'
import SubscriptionItem from './SubscriptionItem.jsx'

const NO_ERRORS = { name: '', amount: '', day: '' }
// Поля формы по порядку: курсор ставится в первое поле с ошибкой
const FIELD_IDS = { name: 'subscription-name', amount: 'subscription-amount', day: 'subscription-day' }

// Возвращает пустую форму с первой категорией
function emptyDraft(categories) {
  return { name: '', amount: '', category: categories[0], day: '' }
}

// Показывает подписки: список, сумму в месяц и форму добавления или изменения
function SubscriptionsCard({ hidden, categories, subscriptions, readable, status, canUndo, onAdd, onUpdate, onDelete, onUndo }) {
  const [draft, setDraft] = useState(() => emptyDraft(categories))
  const [errors, setErrors] = useState(NO_ERRORS)
  // id подписки, которую сейчас меняют; null — форма добавляет новую
  const [editingId, setEditingId] = useState(null)
  // Раскрыта ли форма: «Добавить подписку» и «Изменить» раскрывают её
  const [isFormOpen, setIsFormOpen] = useState(false)
  const sorted = sortSubscriptions(subscriptions)
  const editingIndex = sorted.findIndex((item) => item.id === editingId)
  // Категория подписки могла пропасть из списка — тогда она всё равно видна в выборе
  const options = categories.includes(draft.category) ? categories : [...categories, draft.category]

  // Меняет поле формы и убирает его подсказку
  function changeField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  // Показывает подсказку поля суммы, когда поле не приняло символ
  function showAmountError(message) {
    setErrors((current) => ({ ...current, amount: message }))
  }

  // Раскрывает пустую форму новой подписки и ставит курсор в название
  function openForm() {
    setIsFormOpen(true)
    requestAnimationFrame(() => document.getElementById('subscription-name')?.focus())
  }

  // Сворачивает и очищает форму новой подписки и возвращает курсор на кнопку «Добавить подписку»
  function closeForm() {
    setIsFormOpen(false)
    setDraft(emptyDraft(categories))
    setErrors(NO_ERRORS)
    requestAnimationFrame(() => document.getElementById('open-subscription-form')?.focus())
  }

  // Раскрывает форму с подпиской для изменения и ставит курсор в название
  function startEdit(item) {
    setEditingId(item.id)
    setIsFormOpen(true)
    setDraft(subscriptionToDraft(item))
    setErrors(NO_ERRORS)
    requestAnimationFrame(() => document.getElementById('subscription-name')?.focus())
  }

  // Сворачивает форму, возвращает её к добавлению и курсор — на кнопку «Изменить» этой подписки
  function stopEdit(index) {
    setEditingId(null)
    setIsFormOpen(false)
    setDraft(emptyDraft(categories))
    setErrors(NO_ERRORS)
    requestAnimationFrame(() => document.getElementById(`subscription-${index}-edit`)?.focus())
  }

  // Удаляет подписку; если её меняли — форма возвращается к добавлению
  function handleDelete(id) {
    if (id === editingId) {
      setEditingId(null)
      setIsFormOpen(false)
      setDraft(emptyDraft(categories))
      setErrors(NO_ERRORS)
    }
    onDelete(id)
  }

  // Проверяет форму и сохраняет подписку; при ошибке ставит курсор в первое неверное поле
  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = subscriptionDraftErrors(draft)
    const firstError = Object.keys(FIELD_IDS).find((field) => nextErrors[field] !== '')
    if (firstError) {
      setErrors(nextErrors)
      document.getElementById(FIELD_IDS[firstError]).focus()
    } else if (isDuplicateSubscription(draft, subscriptions, editingId)) {
      setErrors({ ...NO_ERRORS, name: 'Такая подписка уже есть: то же название, сумма, категория и день' })
      document.getElementById('subscription-name').focus()
    } else if (editingId !== null) {
      if (!onUpdate(editingId, draft)) return
      const changed = buildSubscription(draft, editingId)
      stopEdit(sortSubscriptions(subscriptions.map((item) => (item.id === editingId ? changed : item))).findIndex((item) => item.id === editingId))
    } else if (onAdd(draft)) {
      setDraft(emptyDraft(categories))
      closeForm()
    }
  }

  return (
    <section id="subscriptions-section" hidden={hidden} aria-labelledby="subscriptions-title" className={CARD}>
      <h2 id="subscriptions-title" className="mt-0 mb-1 text-title-small font-semibold">Подписки</h2>
      <p className="text-on-surface-variant text-body mt-0 mb-2">Регулярные платежи. Тратой становятся только по нажатию.</p>
      {!readable ? (
        <p id="subscriptions-error" className="text-error text-body m-0 mb-4" role="alert">
          Не удалось прочитать подписки. Они не показаны, а добавление отключено, чтобы ничего не стереть.
        </p>
      ) : null}
      {sorted.length > 0 ? (
        <>
          <p id="subscriptions-total" className="mt-0 mb-2 text-body font-semibold tabular-nums">
            {`Подписки: ${formatTotal(monthlyTotal(sorted))} в месяц`}
          </p>
          <ul id="subscriptions-list" className="list-none m-0 mb-2 p-0 grid grid-cols-1 gap-2">
            {sorted.map((item, index) => (
              <SubscriptionItem
                key={item.id}
                item={item}
                index={index}
                isEditing={item.id === editingId}
                onEdit={startEdit}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        </>
      ) : null}
      {readable && sorted.length === 0 ? <p id="subscriptions-empty" className="text-body mt-0 mb-2">Подписок нет.</p> : null}
      {readable ? (
        <>
          <button id="open-subscription-form" type="button" hidden={isFormOpen} aria-controls="subscription-form" onClick={openForm} className={`${BUTTON_PRIMARY} w-full sm:w-auto text-body`}>
            Добавить подписку
          </button>
        <form id="subscription-form" hidden={!isFormOpen} noValidate onSubmit={handleSubmit}>
          <h3 id="subscription-form-title" className="mt-0 mb-2 text-title-small font-semibold [overflow-wrap:anywhere]">
            {editingId !== null ? `Изменить подписку «${sorted[editingIndex]?.name ?? draft.name}»` : 'Новая подписка'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 items-start">
            <div className="min-w-0">
              <label htmlFor="subscription-name" className={LABEL}>Название</label>
              <input
                id="subscription-name"
                type="text"
                maxLength={MAX_SUBSCRIPTION_NAME}
                placeholder="Яндекс Плюс"
                aria-describedby="subscription-name-error"
                aria-invalid={errors.name !== ''}
                value={draft.name}
                onChange={(event) => changeField('name', event.target.value)}
                className={`${FIELD} px-4 py-2`}
              />
              <p id="subscription-name-error" className={ERROR_TEXT} aria-live="polite">{errors.name}</p>
            </div>
            <div className="min-w-0">
              <label htmlFor="subscription-amount" className={LABEL}>Сумма, ₸</label>
              <MoneyInput
                id="subscription-amount"
                placeholder="2 990"
                value={draft.amount}
                error={errors.amount}
                onChange={(value) => changeField('amount', value)}
                onError={showAmountError}
              />
              <p id="subscription-amount-error" className={ERROR_TEXT} aria-live="polite">{errors.amount}</p>
            </div>
            <div className="min-w-0">
              <label htmlFor="subscription-category" className={LABEL}>Категория</label>
              <select
                id="subscription-category"
                value={draft.category}
                onChange={(event) => changeField('category', event.target.value)}
                className={SELECT}
              >
                <CategoryOptions categories={options} />
              </select>
            </div>
            <div className="min-w-0">
              <label htmlFor="subscription-day" className={LABEL}>День списания</label>
              <input
                id="subscription-day"
                type="number"
                inputMode="numeric"
                min="1"
                max="31"
                step="1"
                placeholder="5"
                aria-describedby="subscription-day-error"
                aria-invalid={errors.day !== ''}
                value={draft.day}
                onChange={(event) => changeField('day', event.target.value)}
                className={`${FIELD} px-4 py-2`}
              />
              <p id="subscription-day-error" className={ERROR_TEXT} aria-live="polite">{errors.day}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            <button id="save-subscription" type="submit" className={`${BUTTON_PRIMARY} w-full sm:w-auto text-body`}>
              {editingId !== null ? 'Сохранить' : 'Добавить подписку'}
            </button>
            <button
              id="cancel-subscription"
              type="button"
              onClick={() => (editingId !== null ? stopEdit(editingIndex) : closeForm())}
              className={`${BUTTON_SECONDARY} w-full sm:w-auto text-body`}
            >
              Отмена
            </button>
          </div>
        </form>
        </>
      ) : null}
      <div className={`flex flex-wrap items-center gap-x-4 gap-y-2${status || canUndo ? ' mt-2' : ''}`}>
        <p id="subscriptions-status" role="status" className="m-0 text-body text-on-surface-variant [overflow-wrap:anywhere] empty:hidden">{status}</p>
        {canUndo ? (
          <button id="subscription-undo" type="button" onClick={onUndo} className={`${BUTTON_SECONDARY} text-body`}>Отменить</button>
        ) : null}
      </div>
    </section>
  )
}

export default SubscriptionsCard
