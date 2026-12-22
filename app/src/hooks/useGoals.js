import { useEffect, useState } from 'react'
import { createGoal, GOALS_KEY, listenGoalsChanged, readGoals, writeGoals } from '../lib/goals.js'
import { formatTotal } from '../lib/money.js'

// Хранит цели копилки, сохраняет их и умеет отменить удаление
export function useGoals(today) {
  const [stored, setStored] = useState(readGoals)
  const [status, setStatus] = useState('')
  // Последняя удалённая цель и её место в списке, чтобы вернуть её кнопкой «Отменить»
  const [removed, setRemoved] = useState(null)

  useEffect(() => {
    // Подхватывает цели, изменённые в другой вкладке
    function handleStorage(event) {
      if (event.key !== null && event.key !== GOALS_KEY) return
      setStored(readGoals())
      setRemoved(null)
    }
    // Подхватывает цели, восстановленные из резервной копии в этой вкладке
    function handleReplace() {
      setStored(readGoals())
      setRemoved(null)
      setStatus('')
    }
    window.addEventListener('storage', handleStorage)
    const stopListening = listenGoalsChanged(handleReplace)
    return () => {
      window.removeEventListener('storage', handleStorage)
      stopListening()
    }
  }, [])

  // Сохраняет новый список целей; false — хранилище не приняло запись
  function save(goals) {
    try {
      writeGoals(goals)
      setStored({ goals, readable: true })
      return true
    } catch {
      return false
    }
  }

  // Добавляет цель из проверенной формы; false — не сохранилось
  function addGoal(draft) {
    const goal = createGoal(draft, today)
    if (!save([...stored.goals, goal])) {
      setStatus('Не удалось сохранить цель. Введённое осталось, попробуйте ещё раз.')
      return false
    }
    setRemoved(null)
    setStatus(`Цель «${goal.name}» добавлена.`)
    return true
  }

  // Кладёт сумму в копилку цели или берёт из неё (minor со знаком минус); false — не сохранилось
  function moveMoney(id, minor) {
    const goal = stored.goals.find((item) => item.id === id)
    if (!goal) return false
    const changed = { ...goal, deposits: [...goal.deposits, { date: today, minor }] }
    if (!save(stored.goals.map((item) => (item.id === id ? changed : item)))) return false
    setRemoved(null)
    setStatus(minor > 0 ? `Отложено ${formatTotal(minor)} на «${goal.name}».` : `Взято ${formatTotal(-minor)} из «${goal.name}».`)
    return true
  }

  // Удаляет цель и запоминает её для отмены
  function deleteGoal(id) {
    const index = stored.goals.findIndex((goal) => goal.id === id)
    if (index === -1) return
    const goal = stored.goals[index]
    if (!save(stored.goals.filter((item) => item.id !== id))) {
      setStatus('Не удалось удалить цель. Попробуйте ещё раз.')
      return
    }
    setRemoved({ goal, index })
    setStatus(`Цель «${goal.name}» удалена.`)
  }

  // Возвращает последнюю удалённую цель на прежнее место
  function undoDelete() {
    if (!removed) return
    const goals = [...stored.goals.slice(0, removed.index), removed.goal, ...stored.goals.slice(removed.index)]
    if (!save(goals)) {
      setStatus('Не удалось вернуть цель. Попробуйте ещё раз.')
      return
    }
    setStatus(`Цель «${removed.goal.name}» возвращена.`)
    setRemoved(null)
  }

  return { goals: stored.goals, readable: stored.readable, status, canUndo: removed !== null, addGoal, moveMoney, deleteGoal, undoDelete }
}
