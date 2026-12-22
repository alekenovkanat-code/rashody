import { useState } from 'react'
import { CARD } from '../lib/classes.js'

// Фото лежит в public/images; путь учитывает папку сайта на GitHub Pages
const PHOTO_URL = `${import.meta.env.BASE_URL}images/project-dark.png`
// Заголовок-кнопка, которая раскрывает и сворачивает текст карточки
const TOGGLE = 'flex w-full min-h-11 items-center justify-between gap-2 p-0 bg-transparent border-0 rounded-sm text-left font-sans text-title-small font-semibold text-on-surface cursor-pointer focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-secondary focus-visible:outline-offset-2'

// Рассказывает о проекте и показывает его фото; текст раскрывается по нажатию на заголовок
function AboutCard() {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <section className={CARD} aria-labelledby="about-title">
      <h2 id="about-title" className="m-0">
        <button id="about-toggle" type="button" aria-expanded={isOpen} aria-controls="about-text" onClick={() => setIsOpen(!isOpen)} className={TOGGLE}>
          О проекте
          <span aria-hidden="true" className={`shrink-0 text-on-surface-variant transition-transform motion-reduce:transition-none${isOpen ? ' rotate-180' : ''}`}>▾</span>
        </button>
      </h2>
      <div id="about-text" hidden={!isOpen} className="mt-2">
      <p className="text-on-surface-variant text-body mt-0 mb-2 leading-normal">
        «Расходы» — личный учёт трат и бюджета в вашем браузере.
      </p>
      <ul className="text-on-surface-variant text-body mt-0 mb-2 leading-normal list-disc pl-4">
        <li className="border-0 py-0">Добавление, изменение, повтор и поиск трат.</li>
        <li className="border-0 py-0">График расходов, лимиты и сравнение месяцев.</li>
        <li className="border-0 py-0">Две темы, локальное хранение и резервные копии.</li>
      </ul>
      <a
        className="transition-[transform,filter,background-color] duration-150 active:scale-[0.98] active:brightness-90 motion-reduce:transition-none motion-reduce:active:scale-100 justify-self-start no-underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 inline-flex items-center justify-center min-h-11 min-w-11 max-w-full font-sans leading-normal font-semibold rounded-full border border-solid px-4 py-2 cursor-pointer whitespace-normal [overflow-wrap:anywhere] focus-visible:outline-secondary disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:border-outline-variant disabled:cursor-not-allowed bg-primary text-on-primary border-primary hover:bg-primary-container active:bg-primary text-center text-body"
        href="https://github.com/alekenovkanat-code/rashody.git"
        target="_blank"
        rel="noopener noreferrer"
      >
        Репозиторий на GitHub
      </a>
      <figure className="mx-0 mt-2 mb-0 flex items-start gap-2">
        <a
          href={PHOTO_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Открыть фото проекта в новой вкладке"
          title="Открыть фото"
          className="inline-flex min-w-11 min-h-11 shrink-0 rounded-lg cursor-zoom-in focus-visible:outline-2 focus-visible:outline-secondary focus-visible:outline-offset-2"
        >
          <img
            className="block w-28 shrink-0 h-auto max-h-16 object-contain border border-solid border-outline-variant rounded-lg"
            src={PHOTO_URL}
            alt="Раздел «Обзор» в тёмной теме: строка быстрого ввода, итог 19 500 ₸ и цветные блоки категорий"
            width="1280"
            height="860"
            loading="lazy"
          />
        </a>
        <figcaption className="m-0 min-w-0 text-on-surface-variant text-body-small leading-normal">
          Текущий вид проекта. Нажмите на фото, чтобы увеличить.
        </figcaption>
      </figure>
      </div>
    </section>
  )
}

export default AboutCard
