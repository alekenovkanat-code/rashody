import { useState } from 'react'

const TIPS = [
  'Записывайте траты каждый день.',
  'Учитывайте даже небольшие покупки.',
  'Проверяйте расходы за неделю.',
  'Задавайте лимиты по категориям.',
  'Добавляйте заметки к необычным тратам.',
  'Сравнивайте расходы с бюджетом.',
  'Сохраняйте резервные копии данных.',
  'Используйте фильтры для анализа трат.',
  'Делитесь данными с друзьями.',
  'Используйте статистику для принятия решений.',
  'Следите за трендами в расходах.',
  'Используйте графики для визуализации трат.',
]

// Возвращает приветствие по текущему часу
function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Доброе утро'
  if (hour < 18) return 'Добрый день'
  return 'Добрый вечер'
}

// Показывает приветствие и совет дня
function Greeting() {
  const [greeting] = useState(getGreeting)
  const [tipIndex, setTipIndex] = useState(() => Math.floor(Math.random() * TIPS.length))

  return (
    <div className="mt-4 p-4 rounded-lg grid grid-cols-1 sm:grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 sm:gap-4 bg-surface-container-high border-l-4 border-secondary shadow-level-1">
      <div className="flex items-center gap-2">
        <span className="text-secondary text-title shrink-0" aria-hidden="true">☀</span>
        <p id="greeting" className="text-secondary text-title font-bold m-0">{greeting}</p>
      </div>
      <p id="daily-tip" className="text-on-surface text-body font-medium m-0">{`Совет дня: ${TIPS[tipIndex]}`}</p>
      <button
        id="next-tip"
        type="button"
        onClick={() => setTipIndex((index) => (index + 1) % TIPS.length)}
        className="min-h-11 min-w-11 max-w-full px-4 py-2 rounded-sm border border-solid border-outline bg-surface-container-high text-on-surface text-body font-semibold cursor-pointer hover:bg-primary-container hover:text-on-primary-container focus-visible:outline-2 focus-visible:outline-secondary focus-visible:outline-offset-2"
      >
        Ещё совет
      </button>
    </div>
  )
}

export default Greeting
