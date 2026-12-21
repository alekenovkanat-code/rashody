// Общие наборы классов Tailwind. Цвета и размеры берутся из @theme в index.html

// Поле ввода без внутренних отступов
export const FIELD = [
  'w-full min-w-0 max-w-full min-h-11 font-sans text-body font-normal leading-normal rounded-lg border',
  'border-solid border-outline-variant bg-surface-container-high text-on-surface',
  'placeholder:text-on-surface-variant placeholder:opacity-100 hover:border-secondary focus-visible:outline-2',
  'focus-visible:outline-solid focus-visible:outline-secondary focus-visible:outline-offset-2',
  'aria-[invalid=true]:border-error! disabled:bg-surface-container-high disabled:text-on-surface-variant',
  'disabled:cursor-not-allowed',
].join(' ')

// Список выбора
export const SELECT = [
  `${FIELD} px-4 py-2`,
  '[appearance:base-select] [&::picker(select)]:[appearance:base-select]',
  '[&::picker(select)]:w-[anchor-size(width)] [&::picker(select)]:min-w-0',
  '[&::picker(select)]:max-w-[calc(100vw-32px)] [&::picker(select)]:max-h-[min(320px,50dvh)]',
  '[&::picker(select)]:overflow-y-auto [&::picker(select)]:box-border [&::picker(select)]:m-0',
  '[&::picker(select)]:p-0 [&::picker(select)]:border [&::picker(select)]:border-solid',
  '[&::picker(select)]:border-outline [&::picker(select)]:rounded-sm [&::picker(select)]:bg-surface',
  '[&::picker(select)]:text-on-surface [&::picker(select)]:text-body [&::picker(select)]:shadow-level-2',
  '[&>option]:min-h-11 [&>option]:min-w-0 [&>option]:px-4 [&>option]:py-2 [&>option]:whitespace-normal',
  '[&>option]:[overflow-wrap:anywhere] [&>option:checked]:bg-primary [&>option:checked]:text-on-primary',
  '[&>option:hover]:bg-primary-container [&>option:hover]:text-on-primary-container',
  '[&>option:focus-visible]:bg-primary-container [&>option:focus-visible]:text-on-primary-container',
].join(' ')

// Подпись над полем
export const LABEL = 'block text-body text-on-surface-variant font-medium mb-2'

// Текст ошибки под полем
export const ERROR_TEXT = 'text-error text-body mt-2 mb-0 [overflow-wrap:anywhere] empty:hidden'

// Карточка раздела
export const CARD = 'min-w-0 bg-surface-container rounded-lg p-4 sm:p-6 scroll-mt-6 border border-outline-variant'

// Общая основа кнопок
export const BUTTON = [
  'transition-[transform,filter,background-color] duration-150 enabled:active:scale-[0.98]',
  'enabled:active:brightness-90 motion-reduce:transition-none motion-reduce:active:scale-100 min-h-11 min-w-11',
  'max-w-full font-sans leading-normal font-semibold rounded-full border border-solid py-2 cursor-pointer',
  'whitespace-normal [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-solid',
  'focus-visible:outline-secondary focus-visible:outline-offset-2 disabled:bg-surface-container-high',
  'disabled:text-on-surface-variant disabled:border-outline-variant disabled:cursor-not-allowed',
  'enabled:hover:bg-primary-container enabled:hover:text-on-primary-container',
].join(' ')

// Главная кнопка
export const BUTTON_PRIMARY = `${BUTTON} px-4 bg-primary text-on-primary border-primary enabled:active:bg-primary enabled:active:text-on-primary`

// Второстепенная кнопка
export const BUTTON_SECONDARY = `${BUTTON} px-4 bg-surface-container-high text-on-surface border-transparent enabled:active:bg-primary enabled:active:text-on-primary`
