import { useEffect, useState } from 'react'
import { formatMonthName } from '../lib/dates.js'
import { buildIncome, INCOMES_KEY, readIncomes, writeIncomes } from '../lib/incomes.js'
import { formatTotal } from '../lib/money.js'

// Хранит доходы и записывает новые
export function useIncomes() {
  const [stored, setStored] = useState(readIncomes)
  const [status, setStatus] = useState('')

  useEffect(() => {
    // Подхватывает доходы, изменённые в другой вкладке
    function handleStorage(event) {
      if (event.key !== null && event.key !== INCOMES_KEY) return
      setStored(readIncomes())
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  // Записывает доход из проверенной формы; shownMonth — открытый месяц. false — не сохранилось
  function addIncome(draft, shownMonth) {
    const item = buildIncome(draft)
    try {
      writeIncomes([...stored.incomes, item])
    } catch {
      setStatus('Не удалось сохранить доход. Введённое осталось, попробуйте ещё раз.')
      return false
    }
    setStored({ incomes: [...stored.incomes, item], readable: true })
    const month = item.date.slice(0, 7)
    const where = month === shownMonth ? '' : ` за ${formatMonthName(month)}`
    setStatus(`Доход «${item.source}» ${formatTotal(item.minor)} записан${where}.`)
    return true
  }

  // Убирает прошлую подсказку, когда форму открывают снова
  function clearStatus() {
    setStatus('')
  }

  return { incomes: stored.incomes, readable: stored.readable, status, addIncome, clearStatus }
}
