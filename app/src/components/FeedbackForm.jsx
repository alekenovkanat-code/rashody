import { useState } from 'react'
import { ERROR_TEXT } from '../lib/classes.js'
import { getFeedbackError } from '../lib/feedback.js'

const FIELDS = [
  { name: 'name', label: 'Имя', type: 'text', autoComplete: 'name' },
  { name: 'contact', label: 'E-mail', type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'Номер', type: 'tel', autoComplete: 'tel' },
  { name: 'message', label: 'Сообщение' },
]
const EMPTY = { name: '', contact: '', phone: '', message: '' }
const FIELD_CLASS = 'block w-full min-w-0 min-h-11 mt-1 rounded-lg border border-outline-variant bg-surface-container-high text-on-surface px-2 py-2 text-body focus-visible:outline-2 focus-visible:outline-secondary focus-visible:outline-offset-2'

// Показывает форму обратной связи с проверкой полей
function FeedbackForm() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState(EMPTY)
  const [status, setStatus] = useState('')

  // Запоминает ввод и сразу проверяет поле
  function handleChange(event) {
    const { name, value } = event.target
    setStatus('')
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: getFeedbackError(name, value) }))
  }

  // Проверяет все поля и объясняет, что отправки нет
  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = Object.fromEntries(FIELDS.map(({ name }) => [name, getFeedbackError(name, values[name])]))
    const wrongField = FIELDS.find(({ name }) => nextErrors[name] !== '')
    setErrors(nextErrors)
    if (wrongField) {
      setStatus('')
      document.getElementById(`feedback-${wrongField.name}`).focus()
    } else {
      setStatus('Сообщение не отправлено и не сохранено. Отправка не настроена; текст оставлен в форме. После обновления страницы он может исчезнуть.')
    }
  }

  // Собирает общие свойства поля
  function getFieldProps(name) {
    return {
      id: `feedback-${name}`,
      name,
      value: values[name],
      onChange: handleChange,
      'aria-describedby': `feedback-${name}-error`,
      'aria-invalid': errors[name] !== '',
    }
  }

  return (
    <section
      id="feedback-section"
      aria-labelledby="feedback-title"
      className="min-w-0 p-4 rounded-lg bg-surface-container shadow-level-1"
    >
      <h2 id="feedback-title" className="m-0 mb-2 text-title-small font-bold">Обратная связь</h2>
      <form id="feedback-form" noValidate onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
        {FIELDS.map(({ name, label, type, autoComplete }) => (
          <div key={name} className={type ? 'min-w-0' : 'min-w-0 sm:col-span-2 lg:col-span-1'}>
            <label htmlFor={`feedback-${name}`} className="min-w-0 text-body text-on-surface-variant">
              {label}
              {type
                ? <input {...getFieldProps(name)} type={type} autoComplete={autoComplete} className={FIELD_CLASS} />
                : <textarea {...getFieldProps(name)} required rows={2} className={`${FIELD_CLASS} resize-y`} />}
            </label>
            <p id={`feedback-${name}-error`} aria-live="polite" className={ERROR_TEXT}>{errors[name]}</p>
          </div>
        ))}
        <button
          type="submit"
          className="min-h-11 min-w-11 px-4 py-2 rounded-sm bg-primary text-on-primary text-body font-semibold cursor-pointer hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-secondary focus-visible:outline-offset-2 sm:justify-self-start"
        >
          Отправить
        </button>
      </form>
      <p
        id="feedback-status"
        role="status"
        className="mt-2 mb-0 text-body text-on-surface-variant [overflow-wrap:anywhere] empty:hidden"
      >
        {status}
      </p>
    </section>
  )
}

export default FeedbackForm
