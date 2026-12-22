import { useEffect, useState } from 'react'
import { createDebt, DEBTS_KEY, listenDebtsChanged, MAX_DEBTS, readDebts, writeDebts } from '../lib/debts.js'

// Хранит долги, сохраняет их и умеет отменить удаление
export function useDebts() {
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

  return { debts: stored.debts, readable: stored.readable, status, canUndo: removed !== null, addDebt, deleteDebt, undoDelete }
}
