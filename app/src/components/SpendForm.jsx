import { useRef, useState } from 'react'
import { BUTTON_PRIMARY, BUTTON_SECONDARY, ERROR_TEXT, FIELD, LABEL, SELECT } from '../lib/classes.js'

const CATEGORIES_KEY = 'rashody.study-categories.v1'
const INITIAL_CATEGORIES = ['Еда', 'Транспорт', 'Дом', 'Другое']

// Объединяет названия без повторов, сохраняя написание первого варианта.
function mergeCategories(names) {
  return names.reduce((categories, name) => {
    const trimmed = name.trim()
    return trimmed && !categories.some((category) => category.toLocaleLowerCase('ru-RU') === trimmed.toLocaleLowerCase('ru-RU'))
      ? [...categories, trimmed] : categories
  }, [])
}

// Читает категории и добавляет названия из прежних учебных трат.
function readCategories(savedCategories) {
  const defaults = mergeCategories([...INITIAL_CATEGORIES, ...savedCategories])
  try {
    const stored = JSON.parse(localStorage.getItem(CATEGORIES_KEY) ?? '[]')
    if (!Array.isArray(stored) || !stored.every((name) => typeof name === 'string' && name.trim())) {
      throw new Error('Invalid study categories')
    }
    return { items: mergeCategories([...defaults, ...stored]), readable: true }
  } catch {
    return { items: defaults, readable: false }
  }
}

// Показывает управляемые поля и передаёт проверенную трату родителю.
function SpendForm({ onAdd, savedCategories = [] }) {
  const [categories, setCategories] = useState(() => readCategories(savedCategories))
  const [newCategory, setNewCategory] = useState('')
  const [newCategoryError, setNewCategoryError] = useState('')
  const [category, setCategory] = useState('')
  const [amount, setAmount] = useState('')
  const [comment, setComment] = useState('')
  const [errors, setErrors] = useState({})
  const categoryInput = useRef(null)
  const amountInput = useRef(null)
  const newCategoryInput = useRef(null)

  // Добавляет и выбирает категорию, не отправляя форму траты.
  function addCategory() {
    const name = newCategory.trim()
    if (!name) {
      setNewCategoryError('Введите название категории')
      newCategoryInput.current.focus()
      return
    }
    const existing = categories.items.find((item) => item.toLocaleLowerCase('ru-RU') === name.toLocaleLowerCase('ru-RU'))
    if (existing) {
      setCategory(existing)
      setNewCategory('')
      setNewCategoryError('')
      setErrors((current) => ({ ...current, category: '' }))
      return
    }
    if (!categories.readable) {
      setNewCategoryError('Не удалось прочитать категории. Сохранённые данные не изменены.')
      return
    }
    const nextCategories = [...categories.items, name]
    try {
      localStorage.setItem(CATEGORIES_KEY, JSON.stringify(nextCategories))
      setCategories({ items: nextCategories, readable: true })
      setCategory(name)
      setNewCategory('')
      setNewCategoryError('')
      setErrors((current) => ({ ...current, category: '' }))
    } catch {
      setNewCategoryError('Не удалось сохранить категорию. Проверьте доступ к хранилищу браузера.')
    }
  }

  // По Enter в названии добавляет категорию вместо отправки траты.
  function handleCategoryKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      addCategory()
    }
  }

  // Проверяет поля, добавляет трату и очищает форму после сохранения.
  function handleSubmit(event) {
    event.preventDefault()
    const value = Number(amount.trim())
    const nextErrors = {}
    if (!category.trim()) nextErrors.category = 'Выберите категорию'
    if (!amount.trim() || Number.isNaN(value) || !Number.isFinite(value) || value <= 0) {
      nextErrors.amount = 'Введите сумму больше нуля'
    } else if (!Number.isSafeInteger(Math.round(value * 100)) || value * 100 < 1) {
      nextErrors.amount = 'Введите сумму от 0,01 до 90 071 992 547 409 ₸'
    }
    setErrors(nextErrors)
    if (nextErrors.category) {
      categoryInput.current.focus()
    } else if (nextErrors.amount) {
      amountInput.current.focus()
    } else if (onAdd({ category: category.trim(), minor: Math.round(value * 100), comment: comment.trim() })) {
      setCategory('')
      setAmount('')
      setComment('')
      setNewCategory('')
      setNewCategoryError('')
      categoryInput.current.focus()
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 min-w-0" aria-labelledby="study-form-title">
      <h3 id="study-form-title" className="m-0 text-title font-semibold">Добавить трату</h3>
      <div>
        <label htmlFor="study-category" className={LABEL}>Категория</label>
        <select id="study-category" ref={categoryInput} value={category} onChange={(event) => {
          setCategory(event.target.value)
          setErrors((current) => ({ ...current, category: '' }))
        }} className={SELECT} aria-invalid={Boolean(errors.category)} aria-describedby="study-category-error">
          <option value="">Выберите категорию</option>
          {categories.items.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
        <p id="study-category-error" className={ERROR_TEXT} aria-live="polite">{errors.category}</p>
      </div>
      <div className="min-w-0">
        <label htmlFor="study-new-category" className={LABEL}>Новая категория</label>
        <div className="flex flex-col sm:flex-row gap-2 items-start">
          <input id="study-new-category" ref={newCategoryInput} type="text" value={newCategory} onChange={(event) => {
            setNewCategory(event.target.value)
            setNewCategoryError('')
          }} onKeyDown={handleCategoryKeyDown} className={`${FIELD} px-4 py-2 sm:flex-1`} aria-invalid={Boolean(newCategoryError)} aria-describedby="study-new-category-error" />
          <button type="button" onClick={addCategory} className={`${BUTTON_SECONDARY} sm:shrink-0`}>Добавить категорию</button>
        </div>
        <p id="study-new-category-error" className={ERROR_TEXT} aria-live="polite">{newCategoryError}</p>
      </div>
      <div>
        <label htmlFor="study-amount" className={LABEL}>Сумма, ₸</label>
        <input id="study-amount" ref={amountInput} type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} className={`${FIELD} px-4 py-2`} aria-invalid={Boolean(errors.amount)} aria-describedby="study-amount-error" />
        <p id="study-amount-error" className={ERROR_TEXT} aria-live="polite">{errors.amount}</p>
      </div>
      <div>
        <label htmlFor="study-comment" className={LABEL}>Комментарий (необязательно)</label>
        <input id="study-comment" type="text" value={comment} onChange={(event) => setComment(event.target.value)} className={`${FIELD} px-4 py-2`} />
      </div>
      <button type="submit" className={`${BUTTON_PRIMARY} justify-self-start`}>Добавить</button>
    </form>
  )
}

export default SpendForm
