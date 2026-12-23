import { useEffect, useState } from 'react'
import { formatMonthName } from '../lib/dates.js'
import { buildIncome, INCOMES_KEY, readIncomes, writeIncomes } from '../lib/incomes.js'
import { formatTotal } from '../lib/money.js'

// Хранит доходы, записывает новые, удаляет и умеет отменить удаление
export function useIncomes() {
  const [stored, setStored] = useState(readIncomes)
  const [status, setStatus] = useState('')
  // Последний удалённый доход и его место в списке, чтобы вернуть его кнопкой «Отменить»
  const [removed, setRemoved] = useState(null)

  useEffect(() => {
    // Подхватывает доходы, изменённые в другой вкладке
    function handleStorage(event) {
      if (event.key !== null && event.key !== INCOMES_KEY) return
      setStored(readIncomes())
      setRemoved(null)
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  // Сохраняет новый список доходов; false — хранилище не приняло запись
  function save(incomes) {
    try {
      writeIncomes(incomes)
      setStored({ incomes, readable: true })
      return true
    } catch {
      return false
    }
  }

  // Записывает доход из проверенной формы; shownMonth — открытый месяц. false — не сохранилось
  function addIncome(draft, shownMonth) {
    const item = buildIncome(draft)
    if (!save([...stored.incomes, item])) {
      setStatus('Не удалось сохранить доход. Введённое осталось, попробуйте ещё раз.')
      return false
    }
    setRemoved(null)
    const month = item.date.slice(0, 7)
    const where = month === shownMonth ? '' : ` за ${formatMonthName(month)}`
    setStatus(`Доход «${item.source}» ${formatTotal(item.minor)} записан${where}.`)
    return true
  }

  // Удаляет доход и запоминает его для отмены
  function deleteIncome(id) {
    const index = stored.incomes.findIndex((item) => item.id === id)
    if (index === -1) return
    const item = stored.incomes[index]
    if (!save(stored.incomes.filter((other) => other.id !== id))) {
      setStatus('Не удалось удалить доход. Попробуйте ещё раз.')
      return
    }
    setRemoved({ item, index })
    setStatus(`Доход «${item.source}» ${formatTotal(item.minor)} удалён.`)
  }

  // Возвращает последний удалённый доход на прежнее место
  function undoDelete() {
    if (!removed) return
    const incomes = [...stored.incomes.slice(0, removed.index), removed.item, ...stored.incomes.slice(removed.index)]
    if (!save(incomes)) {
      setStatus('Не удалось вернуть доход. Попробуйте ещё раз.')
      return
    }
    setStatus(`Доход «${removed.item.source}» ${formatTotal(removed.item.minor)} возвращён.`)
    setRemoved(null)
  }

  // Убирает прошлую подсказку и отмену удаления, когда форму открывают снова
  function clearStatus() {
    setStatus('')
    setRemoved(null)
  }

  return {
    incomes: stored.incomes, readable: stored.readable, status, canUndo: removed !== null, addIncome, deleteIncome, undoDelete, clearStatus,
  }
}
