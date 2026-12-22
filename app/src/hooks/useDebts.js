import { useEffect, useState } from 'react'
import { formatTotal } from '../lib/money.js'
import { createDebt, DEBTS_KEY, getRemaining, listenDebtsChanged, MAX_DEBTS, readDebts, writeDebts } from '../lib/debts.js'

// Хранит долги, сохраняет их и умеет отменить удаление
export function useDebts(today) {
  const [stored, setStored] = useState(readDebts)
  const [status, setStatus] = useState('')
  // Последний удалённый долг и его место в списке, чтобы вернуть его кнопкой «Отменить»
  const [removed, setRemoved] = useState(null)

  useEffect(() => {
    // Подхватывает долги, изменённые в другой вкладке
    function handleStorage(event) {
      if (event.key !== null && event.key !== DEBTS_KEY) return
      setStored(readDebts())
      setRemoved(null)
    }
    // Подхватывает долги, восстановленные из резервной копии в этой вкладке
    function handleReplace() {
      setStored(readDebts())
      setRemoved(null)
      setStatus('')
    }
    window.addEventListener('storage', handleStorage)
    const stopListening = listenDebtsChanged(handleReplace)
    return () => {
      window.removeEventListener('storage', handleStorage)
      stopListening()
    }
  }, [])

  // Сохраняет новый список долгов; false — хранилище не приняло запись
  function save(debts) {
    try {
      writeDebts(debts)
      setStored({ debts, readable: true })
      return true
    } catch {
      return false
    }
  }

  // Добавляет долг из проверенной формы; false — не сохранилось
  function addDebt(draft) {
    if (stored.debts.length >= MAX_DEBTS) {
      setStatus(`Долгов уже ${MAX_DEBTS}. Удалите закрытые, чтобы добавить новый.`)
      return false
    }
    const debt = createDebt(draft)
    if (!save([...stored.debts, debt])) {
      setStatus('Не удалось сохранить долг. Введённое осталось, попробуйте ещё раз.')
      return false
    }
    setRemoved(null)
    setStatus(`Долг «${debt.person}» добавлен.`)
    return true
  }

  // Записывает возврат части долга; если вернули всё, закрывает долг; false — не сохранилось
  function repay(id, minor) {
    const debt = stored.debts.find((item) => item.id === id)
    if (!debt) return false
    const paid = { ...debt, payments: [...debt.payments, { date: today, minor }] }
    const changed = getRemaining(paid) === 0 ? { ...paid, closed: today } : paid
    if (!save(stored.debts.map((item) => (item.id === id ? changed : item)))) return false
    setRemoved(null)
    setStatus(changed.closed
      ? `Долг «${debt.person}» закрыт: вернули всё.`
      : `Записан возврат ${formatTotal(minor)}. Осталось ${formatTotal(getRemaining(changed))}.`)
    return true
  }

  // Закрывает долг: он уходит в «Закрытые»
  function closeDebt(id) {
    const debt = stored.debts.find((item) => item.id === id)
    if (!debt) return
    if (!save(stored.debts.map((item) => (item.id === id ? { ...item, closed: today } : item)))) {
      setStatus('Не удалось закрыть долг. Попробуйте ещё раз.')
      return
    }
    setRemoved(null)
    setStatus(`Долг «${debt.person}» закрыт.`)
  }

  // Удаляет долг и запоминает его для отмены
  function deleteDebt(id) {
    const index = stored.debts.findIndex((debt) => debt.id === id)
    if (index === -1) return
    const debt = stored.debts[index]
    if (!save(stored.debts.filter((item) => item.id !== id))) {
      setStatus('Не удалось удалить долг. Попробуйте ещё раз.')
      return
    }
    setRemoved({ debt, index })
    setStatus(`Долг «${debt.person}» удалён.`)
  }

  // Возвращает последний удалённый долг на прежнее место
  function undoDelete() {
    if (!removed) return
    const debts = [...stored.debts.slice(0, removed.index), removed.debt, ...stored.debts.slice(removed.index)]
    if (!save(debts)) {
      setStatus('Не удалось вернуть долг. Попробуйте ещё раз.')
      return
    }
    setStatus(`Долг «${removed.debt.person}» возвращён.`)
    setRemoved(null)
  }

  return { debts: stored.debts, readable: stored.readable, status, canUndo: removed !== null, addDebt, repay, closeDebt, deleteDebt, undoDelete }
}
