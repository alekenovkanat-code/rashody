import { BUTTON_PRIMARY, BUTTON_SECONDARY, ERROR_TEXT, FIELD, LABEL, SELECT } from '../lib/classes.js'
import CategoryOptions from './CategoryOptions.jsx'
import MoneyInput from './MoneyInput.jsx'
import CategoryCreator from './CategoryCreator.jsx'

// Показывает форму новой или изменяемой траты
function ExpenseForm({ draft, errors, isEditing, status, categories, onCategoryAdd, onChange, onAmountError, onSubmit, onCancel }) {
  // Проверяет и сохраняет трату без перезагрузки страницы
  function handleSubmit(event) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <section className="min-w-0 p-4 sm:p-6 rounded-lg bg-surface-container border border-outline-variant scroll-mt-6" id="add-expense" aria-labelledby="form-title">
      <h2 id="form-title" className="mt-0 mb-4 text-title font-semibold">{isEditing ? 'Изменить трату' : 'Добавить трату'}</h2>
      <form
        id="expense-form"
        noValidate
        onSubmit={handleSubmit}
        className="min-w-0"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start [&>div]:min-w-0">
          <div>
            <label htmlFor="amount" className={LABEL}>Сумма, ₸</label>
            <MoneyInput
              id="amount"
              name="amount"
              placeholder="5 000"
              required
              value={draft.amount}
              error={errors.amount}
              onChange={(value) => onChange('amount', value)}
              onError={onAmountError}
            />
            <p className={ERROR_TEXT} id="amount-error" aria-live="polite">{errors.amount}</p>
          </div>
          <div>
            <label htmlFor="category" className={LABEL}>Категория</label>
            <select
              id="category"
              name="category"
              value={draft.category}
              onChange={(event) => onChange('category', event.target.value)}
              className={SELECT}
            >
              <CategoryOptions categories={categories} />
            </select>
          </div>
          <div>
            <label htmlFor="date" className={LABEL}>Дата</label>
            <input
              id="date"
              name="date"
              type="date"
              required
              aria-describedby="date-error"
              aria-invalid={errors.date !== ''}
              value={draft.date}
              onChange={(event) => onChange('date', event.target.value)}
              className={`${FIELD} px-4 py-2`}
            />
            <p className={ERROR_TEXT} id="date-error" aria-live="polite">{errors.date}</p>
          </div>
          <div>
            <label htmlFor="comment" className={LABEL}>
              Комментарий{' '}
              <span className="text-caption text-on-surface-variant font-normal">(необязательно)</span>
            </label>
            <input
              id="comment"
              name="comment"
              type="text"
              maxLength={200}
              placeholder="На что потратили"
              aria-describedby="comment-counter comment-error"
              aria-invalid={errors.comment !== ''}
              value={draft.comment}
              onChange={(event) => onChange('comment', event.target.value)}
              className={`${FIELD} px-4 py-2`}
            />
            <p id="comment-counter" className="mt-2 mb-0 text-caption text-on-surface-variant">{`${draft.comment.length} / 200`}</p>
            <p id="comment-error" className={ERROR_TEXT} aria-live="polite">{errors.comment}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 mt-4">
          <button id="save-expense" type="submit" className={`${BUTTON_PRIMARY} w-full sm:w-auto sm:min-w-44 text-body`}>
            {isEditing ? 'Сохранить изменения' : 'Добавить'}
          </button>
          <button
            id="cancel-edit"
            type="button"
            hidden={!isEditing}
            onClick={onCancel}
            className={`${BUTTON_SECONDARY} w-full sm:w-auto text-body`}
          >
            Отменить изменение
          </button>
        </div>
        <p
          id="status"
          role="status"
          className="mt-2 mb-0 xl:col-span-full text-body text-on-surface-variant [overflow-wrap:anywhere] empty:hidden"
        >
          {status}
        </p>
      </form>
      <CategoryCreator onAdd={onCategoryAdd} />
    </section>
  )
}

export default ExpenseForm
