import { splitBlocks, sumShares } from '../lib/blocks.js'
import CategoryBlock from './CategoryBlock.jsx'

// Раскладывает блоки по долям: на телефоне в две колонки, шире — плиткой
function BlockGroup({ blocks, column = false, onOpen }) {
  if (blocks.length === 1) return <CategoryBlock block={blocks[0]} onOpen={onOpen} />
  return (
    <div
      className={`contents sm:flex ${column ? 'sm:flex-col' : 'sm:flex-row'} gap-2 sm:basis-0`}
      style={{ flexGrow: sumShares(blocks) * 10 }}
    >
      {splitBlocks(blocks).map((part) => (
        <BlockGroup key={part[0].category ?? 'rest'} blocks={part} column={!column} onOpen={onOpen} />
      ))}
    </div>
  )
}

export default BlockGroup
