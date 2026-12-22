import { BUTTON_SECONDARY } from '../lib/classes.js'
import { formatTotal } from '../lib/money.js'
import { formatSpendCount } from '../lib/tags.js'

const TAG_BUTTON = [
  'min-h-11 max-w-full px-4 py-2 rounded-full border border-solid border-outline-variant bg-surface-container-high',
  'text-body text-on-surface text-left [overflow-wrap:anywhere] cursor-pointer',
  'aria-pressed:bg-primary aria-pressed:text-on-primary aria-pressed:border-primary',
  'hover:bg-primary-container hover:text-on-primary-container focus-visible:outline-2 focus-visible:outline-solid',
  'focus-visible:outline-secondary focus-visible:outline-offset-2 transition-colors motion-reduce:transition-none',
].join(' ')

// Показывает метки месяца и выбранную метку с суммой за всё время
function TagFilter({ tags, activeTag, activeTotal, onChoose, onClear }) {
  if (!tags.length && !activeTag) return null
  return (
    <div id="tag-filter" className="mt-2">
      {tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h3 className="text-body font-semibold text-on-surface-variant m-0">Метки месяца</h3>
          <ul id="month-tags" className="list-none m-0 p-0 flex flex-wrap gap-2">
            {tags.map((item) => (
              <li key={item.tag} className="max-w-full">
                <button
                  type="button"
                  aria-pressed={item.tag === activeTag}
                  onClick={() => onChoose(item.tag)}
                  className={TAG_BUTTON}
                >
                  <span className="font-semibold">#{item.tag}</span>
                  {` · ${formatSpendCount(item.count)} · ${formatTotal(item.amount)}`}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {activeTag && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mt-2 px-4 py-2 rounded-lg bg-surface">
          <p id="tag-summary" className="m-0 min-w-0 text-body font-semibold [overflow-wrap:anywhere]">
            {`#${activeTag}: ${formatTotal(activeTotal)} за всё время`}
          </p>
          <button id="tag-clear" type="button" onClick={onClear} className={`${BUTTON_SECONDARY} w-auto m-0 text-body`}>
            Все траты
          </button>
        </div>
      )}
    </div>
  )
}

export default TagFilter
