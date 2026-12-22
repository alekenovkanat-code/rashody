import Icon from './Icon.jsx'

const ICONS = {
  Еда: 'M5 3v7m3-7v7M3 3v5a3 3 0 0 0 6 0V3M6 11v10M17 21V3c-4 3-4 9 0 9',
  Транспорт: 'M5 17h14V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2Zm0-9h14M8 17v3m8-3v3M8 13h.01M16 13h.01',
  Жилье: 'm3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8',
  Другое: 'M4 4h6v6H4Zm10 0h6v6h-6ZM4 14h6v6H4Zm10 0h6v6h-6Z',
}

// Показывает цветной значок категории; small — 32 px для плотных списков
function CategoryIcon({ category, color, small = false }) {
  const path = Object.hasOwn(ICONS, category) ? ICONS[category] : ICONS.Другое
  return (
    <span
      className={`category-icon inline-flex items-center justify-center ${small ? 'w-8 h-8' : 'w-11 h-11'} shrink-0 rounded-full bg-[var(--category-color)] text-on-block`}
      style={{ '--category-color': color }}
      aria-hidden="true"
    >
      <Icon className={small ? 'w-5 h-5' : 'w-6 h-6'}><path d={path} /></Icon>
    </span>
  )
}

export default CategoryIcon
