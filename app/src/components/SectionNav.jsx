import { VIEW_TITLES } from '../lib/constants.js'
import Icon from './Icon.jsx'

const listIcon = (
  <>
    <rect x="5" y="3" width="14" height="18" rx="3" />
    <path d="M9 8h6M9 12h6M9 16h3" />
  </>
)

const LINKS = [
  { view: 'overview', href: '#overview', section: 'overview', icon: <><path d="m3 10 9-7 9 7v10H3Z" /><path d="M9 20v-7h6v7" /></> },
  { view: 'expenses', href: '#history-section', section: 'expenses-view', icon: listIcon },
  { view: 'budget', href: '#budget-section', section: 'budget-section', icon: <path d="M5 20v-6m7 6V8m7 12V3" /> },
  { view: 'report', href: '#report-section', section: 'report-section', icon: listIcon },
  {
    view: 'more',
    href: '#more-section',
    section: 'more-section',
    icon: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  },
]

// Показывает панель разделов: сверху на компьютере, снизу на телефоне
function SectionNav({ view }) {
  return (
    <div className="px-4 sm:px-6 md:pt-6 flex items-center justify-between gap-4">
      <a
        className="hidden md:inline-flex items-center min-h-11 text-title font-bold tracking-[-0.03em] no-underline text-on-surface focus-visible:outline-2 focus-visible:outline-secondary focus-visible:outline-offset-2 rounded-sm"
        href="#overview"
      >
        Расходы
      </a>
      <nav
        className="fixed inset-x-2 bottom-[calc(8px+env(safe-area-inset-bottom))] z-30 grid grid-cols-5 gap-1 p-1 rounded-xl bg-surface-container-high shadow-level-3 md:static md:flex md:shadow-none"
        aria-label="Разделы"
      >
        {LINKS.map((link) => (
          <a
            key={link.view}
            href={link.href}
            aria-controls={link.section}
            aria-current={link.view === view ? 'location' : undefined}
            className="min-w-0 min-h-11 flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 px-1 md:px-4 py-2 rounded-xl text-on-surface no-underline text-caption md:text-body font-semibold aria-[current=location]:bg-primary aria-[current=location]:text-on-primary hover:bg-primary-container hover:text-on-primary-container! focus-visible:outline-2 focus-visible:outline-secondary focus-visible:outline-offset-2"
          >
            <Icon>{link.icon}</Icon>
            <span>{VIEW_TITLES[link.view]}</span>
          </a>
        ))}
      </nav>
    </div>
  )
}

export default SectionNav
