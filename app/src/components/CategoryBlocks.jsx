import { buildBlocks } from '../lib/blocks.js'
import CategoryBlock from './CategoryBlock.jsx'

// Показывает траты месяца цветными блоками: на телефоне и планшете в две колонки, на компьютере — одним рядом, ширина блока по доле
function CategoryBlocks({ categories, total, onOpen }) {
  const blocks = buildBlocks(categories, total)
  return (
    <section className="mb-4" aria-labelledby="category-title">
      <h2 id="category-title" className="sr-only">По категориям</h2>
      {blocks.length === 0 ? (
        <p id="category-empty" className="m-0 min-h-24 p-4 grid place-items-center text-center rounded-xl bg-surface-container text-body text-on-surface-variant">
          Запишите первую трату в строке выше
        </p>
      ) : (
        <div id="category-totals" className="grid grid-cols-2 lg:flex lg:flex-row lg:flex-wrap gap-2 lg:min-h-32">
          {blocks.map((block) => (
            <CategoryBlock key={block.category ?? 'rest'} block={block} onOpen={onOpen} />
          ))}
        </div>
      )}
    </section>
  )
}

export default CategoryBlocks
