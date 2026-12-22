// Показывает полосу: какая доля лимита уже потрачена
function LimitProgress({ category, percent }) {
  return (
    <progress
      max="100"
      value={Number(percent > 100n ? 100n : percent)}
      aria-label={`Использовано лимита: ${category}`}
      className="block w-full h-2 accent-success border-0 rounded-full overflow-hidden mt-1 appearance-none [&::-webkit-progress-bar]:bg-surface-container-high [&::-webkit-progress-value]:bg-success [&::-moz-progress-bar]:bg-success"
    />
  )
}

export default LimitProgress
