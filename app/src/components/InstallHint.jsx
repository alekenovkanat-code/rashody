import { useState } from 'react'
import { CARD } from '../lib/classes.js'

const TEXT = 'text-on-surface-variant text-body mt-0 leading-normal'
// Заголовок-кнопка, которая раскрывает и сворачивает текст карточки
const TOGGLE = 'flex w-full min-h-11 items-center justify-between gap-2 p-0 bg-transparent border-0 rounded-sm text-left font-sans text-title-small font-semibold text-on-surface cursor-pointer focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-secondary focus-visible:outline-offset-2'

// Подсказывает, как поставить «Расходы» на главный экран телефона; текст раскрывается по нажатию на заголовок
function InstallHint() {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <section className={CARD} aria-labelledby="install-title">
      <h2 id="install-title" className="m-0">
        <button id="install-toggle" type="button" aria-expanded={isOpen} aria-controls="install-text" onClick={() => setIsOpen(!isOpen)} className={TOGGLE}>
          Как поставить на телефон
          <span aria-hidden="true" className={`shrink-0 text-on-surface-variant transition-transform motion-reduce:transition-none${isOpen ? ' rotate-180' : ''}`}>▾</span>
        </button>
      </h2>
      <div id="install-text" hidden={!isOpen} className="mt-2">
      <ul className={`${TEXT} mb-2 list-disc pl-4`}>
        <li className="border-0 py-0">Android, Chrome: меню ⋮ → «Установить приложение».</li>
        <li className="border-0 py-0">iPhone, Safari: «Поделиться» → «На экран „Домой“».</li>
      </ul>
      <p className={`${TEXT} mb-2`}>
        После первого открытия с интернетом «Расходы» работают и без сети.
      </p>
      <p className={`${TEXT} mb-0`}>
        На iPhone траты в приложении с экрана «Домой» и в Safari хранятся отдельно. Перенесите их копией: «Скачать копию» и «Восстановить из файла».
      </p>
      </div>
    </section>
  )
}

export default InstallHint
