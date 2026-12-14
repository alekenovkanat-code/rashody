// Показывает круглую кнопку «+», которая открывает форму траты
function QuickAdd({ onClick }) {
  return (
    <a
      id="quick-add"
      href="#add-expense"
      aria-label="Добавить трату"
      onClick={onClick}
      className="transition-[transform,filter,background-color] duration-150 active:scale-[0.98] active:brightness-90 motion-reduce:transition-none motion-reduce:active:scale-100 fixed right-4 lg:right-[max(24px,calc((100vw-1280px)/2+24px))] bottom-[calc(96px+env(safe-area-inset-bottom))] md:bottom-4 z-40 shadow-level-3 shrink-0 w-12 h-12 rounded-full! no-underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 inline-flex items-center justify-center min-h-11 min-w-11 max-w-full font-sans leading-normal font-semibold rounded-sm border border-solid px-4 py-2 cursor-pointer whitespace-normal [overflow-wrap:anywhere] focus-visible:outline-secondary disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:border-outline-variant disabled:cursor-not-allowed bg-primary text-on-primary border-primary hover:bg-primary-container active:bg-primary text-center text-body"
    >
      <span aria-hidden="true">＋</span>
      <span className="sr-only">Добавить трату</span>
    </a>
  )
}

export default QuickAdd
