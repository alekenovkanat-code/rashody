import { buildBlocks } from '../lib/blocks.js'
import BlockGroup from './BlockGroup.jsx'

// Показывает траты месяца цветными блоками категорий
function CategoryBlocks({ categories, total, onOpen }) {
  const blocks = buildBlocks(categories, total)
  return (
    <section className="mb-6" aria-labelledby="category-title">
      <h2 id="category-title" className="sr-only">По категориям</h2>
      {blocks.length === 0 ? (
        <p id="category-empty" className="m-0 min-h-40 p-6 grid place-items-center text-center rounded-xl bg-surface-container text-body text-on-surface-variant">
          Запишите первую трату в строке выше
        </p>
      ) : (
        <div id="category-totals" className={`flex flex-col sm:flex-row gap-2 ${blocks.length > 4 ? 'sm:min-h-128' : 'sm:min-h-104'}`}>
          <BlockGroup blocks={blocks} onOpen={onOpen} />
        </div>
      )}
    </section>
  )
}

export default CategoryBlocks
