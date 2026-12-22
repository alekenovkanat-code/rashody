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
  'Смотрите, на что уходит больше всего.',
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

// Показывает приветствие и совет дня одной строкой вверху «Обзора»
function Greeting({ hidden }) {
  const [greeting] = useState(getGreeting)
  const [tipIndex, setTipIndex] = useState(() => Math.floor(Math.random() * TIPS.length))

  return (
    <div hidden={hidden} className="mb-2 pl-4 pr-2 rounded-lg flex items-center gap-2 bg-surface-container">
      <span className="text-on-surface-variant text-body shrink-0" aria-hidden="true">☀</span>
      <p className="m-0 min-w-0 flex-1 py-2 text-body text-on-surface-variant [overflow-wrap:anywhere]">
        <span className="max-sm:hidden">
          <span id="greeting" className="text-on-surface font-medium">{greeting}</span>
          {' · '}
        </span>
        <span id="daily-tip">{`Совет: ${TIPS[tipIndex]}`}</span>
      </p>
      <button
        id="next-tip"
        type="button"
        onClick={() => setTipIndex((index) => (index + 1) % TIPS.length)}
        className="shrink-0 min-h-11 min-w-11 px-2 rounded-lg border-0 bg-transparent text-on-surface text-body font-semibold underline underline-offset-4 cursor-pointer hover:bg-primary-container hover:text-on-primary-container focus-visible:outline-2 focus-visible:outline-secondary focus-visible:outline-offset-2"
      >
        Ещё совет
      </button>
    </div>
  )
}

export default Greeting
