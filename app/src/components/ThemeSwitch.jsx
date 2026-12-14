import Icon from './Icon.jsx'

const THEMES = [
  {
    theme: 'light',
    label: 'Светлая тема',
    icon: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>,
  },
  { theme: 'dark', label: 'Тёмная тема', icon: <path d="M20.5 13A8.6 8.6 0 0 1 11 3.5 8.6 8.6 0 1 0 20.5 13Z" /> },
]

// Переключает светлую и тёмную темы
function ThemeSwitch({ theme, onChoose }) {
  return (
    <div className="shrink-0" role="group" aria-label="Тема оформления">
      <div className="inline-flex p-1 rounded-full bg-surface-container-high gap-1">
        {THEMES.map((item) => (
          <button
            key={item.theme}
            id={`theme-${item.theme}`}
            type="button"
            aria-label={item.label}
            aria-pressed={item.theme === theme}
            title={item.label}
            onClick={() => onChoose(item.theme)}
            className="min-w-11 min-h-11 w-11 h-11 inline-flex items-center justify-center rounded-full text-on-surface-variant cursor-pointer aria-pressed:bg-primary aria-pressed:text-on-primary hover:bg-primary-container hover:text-on-primary-container focus-visible:outline-2 focus-visible:outline-secondary focus-visible:outline-offset-2 transition-colors motion-reduce:transition-none"
          >
            <Icon>{item.icon}</Icon>
          </button>
        ))}
      </div>
    </div>
  )
}

export default ThemeSwitch
