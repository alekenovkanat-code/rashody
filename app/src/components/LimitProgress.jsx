import { formatTotal } from '../lib/money.js'

// Показывает остаток лимита и долю потраченного
function LimitProgress({ category, spent, limit }) {
  const percent = (spent * 100n) / BigInt(limit)
  const balance = BigInt(limit) - spent
  return (
    <>
      <p className={`text-body my-2 [overflow-wrap:anywhere]${balance < 0n ? ' text-error' : ''}`}>
        {balance < 0n ? `Перерасход ${formatTotal(-balance)}` : `Осталось ${formatTotal(balance)}`}
      </p>
      <progress
        max="100"
        value={Number(percent > 100n ? 100n : percent)}
        aria-label={`Использовано лимита: ${category}`}
        className="block w-full h-2 accent-success border-0 rounded-full overflow-hidden mt-2 appearance-none [&::-webkit-progress-bar]:bg-surface-container-high [&::-webkit-progress-value]:bg-success [&::-moz-progress-bar]:bg-success"
      />
      <p className="text-on-surface-variant text-caption my-2">{`Использовано ${percent}%`}</p>
    </>
  )
}

export default LimitProgress
