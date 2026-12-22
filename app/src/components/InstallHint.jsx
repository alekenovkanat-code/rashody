import { CARD } from '../lib/classes.js'

const TEXT = 'text-on-surface-variant text-body mt-0 leading-normal'

// Подсказывает, как поставить «Расходы» на главный экран телефона
function InstallHint() {
  return (
    <section className={CARD} aria-labelledby="install-title">
      <h2 id="install-title" className="mt-0 mb-2 text-title-small font-semibold">Как поставить на телефон</h2>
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
    </section>
  )
}

export default InstallHint
