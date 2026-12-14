import { FIELD } from '../lib/classes.js'

const ALLOWED = /^[0-9   .,-]*$/
const CHARACTER_ERROR = 'Введите сумму без букв и посторонних символов'

// Поле суммы: буквы и посторонние символы не принимает и объясняет отказ
function MoneyInput({ id, value, error, onChange, onError, ...rest }) {
  // Отклоняет неверный текст до того, как он попадёт в поле
  function rejectText(event, text) {
    if (typeof text !== 'string' || ALLOWED.test(text)) return
    event.preventDefault()
    onError(CHARACTER_ERROR)
  }

  // Принимает новое значение, если в нём только допустимые символы
  function handleChange(event) {
    if (ALLOWED.test(event.target.value)) onChange(event.target.value)
    else onError(CHARACTER_ERROR)
  }

  return (
    <input
      {...rest}
      id={id}
      type="text"
      inputMode="decimal"
      value={value}
      aria-describedby={`${id}-error`}
      aria-invalid={error !== ''}
      onBeforeInput={(event) => rejectText(event, event.data)}
      onPaste={(event) => rejectText(event, event.clipboardData.getData('text'))}
      onDrop={(event) => rejectText(event, event.dataTransfer.getData('text'))}
      onChange={handleChange}
      className={`${FIELD} px-4 py-2`}
    />
  )
}

export default MoneyInput
