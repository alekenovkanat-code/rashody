import { useEffect, useState } from 'react'
import {
  buildSubscription, listenSubscriptionsChanged, MAX_SUBSCRIPTIONS, readSubscriptions, SUBSCRIPTIONS_KEY, writeSubscriptions,
} from '../lib/subscriptions.js'

// Хранит подписки, сохраняет их и умеет отменить удаление
export function useSubscriptions() {
  const [stored, setStored] = useState(readSubscriptions)
  const [status, setStatus] = useState('')
  // Последняя удалённая подписка и её место в списке, чтобы вернуть её кнопкой «Отменить»
  const [removed, setRemoved] = useState(null)

  useEffect(() => {
    // Подхватывает подписки, изменённые в другой вкладке
    function handleStorage(event) {
      if (event.key !== null && event.key !== SUBSCRIPTIONS_KEY) return
      setStored(readSubscriptions())
      setRemoved(null)
    }
    // Подхватывает подписки, восстановленные из резервной копии в этой вкладке
    function handleReplace() {
      setStored(readSubscriptions())
      setRemoved(null)
      setStatus('')
    }
    window.addEventListener('storage', handleStorage)
    const stopListening = listenSubscriptionsChanged(handleReplace)
    return () => {
      window.removeEventListener('storage', handleStorage)
      stopListening()
    }
  }, [])

  // Сохраняет новый список подписок; false — хранилище не приняло запись
  function save(subscriptions) {
    try {
      writeSubscriptions(subscriptions)
      setStored({ subscriptions, readable: true })
      return true
    } catch {
      return false
    }
  }

  // Добавляет подписку из проверенной формы; false — не сохранилось
  function addSubscription(draft) {
    if (stored.subscriptions.length >= MAX_SUBSCRIPTIONS) {
      setStatus(`Подписок уже ${MAX_SUBSCRIPTIONS}. Удалите ненужные, чтобы добавить новую.`)
      return false
    }
    const item = buildSubscription(draft)
    if (!save([...stored.subscriptions, item])) {
      setStatus('Не удалось сохранить подписку. Введённое осталось, попробуйте ещё раз.')
      return false
    }
    setRemoved(null)
    setStatus(`Подписка «${item.name}» добавлена.`)
    return true
  }

  // Сохраняет изменённую подписку; false — не сохранилось
  function updateSubscription(id, draft) {
    if (!stored.subscriptions.some((item) => item.id === id)) {
      setStatus('Эта подписка уже удалена.')
      return false
    }
    const changed = buildSubscription(draft, id)
    if (!save(stored.subscriptions.map((item) => (item.id === id ? changed : item)))) {
      setStatus('Не удалось сохранить изменения. Введённое осталось, попробуйте ещё раз.')
      return false
    }
    setRemoved(null)
    setStatus(`Подписка «${changed.name}» изменена.`)
    return true
  }

  // Удаляет подписку и запоминает её для отмены
  function deleteSubscription(id) {
    const index = stored.subscriptions.findIndex((item) => item.id === id)
    if (index === -1) return
    const item = stored.subscriptions[index]
    if (!save(stored.subscriptions.filter((other) => other.id !== id))) {
      setStatus('Не удалось удалить подписку. Попробуйте ещё раз.')
      return
    }
    setRemoved({ item, index })
    setStatus(`Подписка «${item.name}» удалена.`)
  }

  // Возвращает последнюю удалённую подписку на прежнее место
  function undoDelete() {
    if (!removed) return
    const subscriptions = [...stored.subscriptions.slice(0, removed.index), removed.item, ...stored.subscriptions.slice(removed.index)]
    if (!save(subscriptions)) {
      setStatus('Не удалось вернуть подписку. Попробуйте ещё раз.')
      return
    }
    setStatus(`Подписка «${removed.item.name}» возвращена.`)
    setRemoved(null)
  }

  return {
    subscriptions: stored.subscriptions,
    readable: stored.readable,
    status,
    canUndo: removed !== null,
    addSubscription,
    updateSubscription,
    deleteSubscription,
    undoDelete,
  }
}
