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

// Показывает меню разделов: слева на компьютере, снизу на телефоне
function Sidebar({ view }) {
  return (
    <aside className="static w-full min-w-0 px-4 py-4 sm:px-6 lg:z-30 lg:fixed lg:inset-y-0 lg:left-[max(0px,calc((100vw-1280px)/2))] lg:w-56 lg:px-4 lg:py-4 bg-surface-container border-b border-solid border-x-0 border-t-0 lg:border-b-0 lg:border-r border-outline-variant overflow-y-auto flex flex-col">
      <a
        className="inline-flex items-center min-h-11 min-w-0 text-title font-bold tracking-[-0.7px] no-underline text-on-surface focus-visible:outline-2 focus-visible:outline-secondary focus-visible:outline-offset-2 rounded-sm"
        href="#overview"
      >
        Расходы
        <span className="text-secondary" aria-hidden="true">.</span>
      </a>
      <p className="text-caption text-on-surface-variant uppercase tracking-[1.5px] mt-2 mb-0 hidden lg:block">Личные финансы</p>
      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 gap-1 bg-surface-container border-t border-outline-variant px-2 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] shadow-level-2 md:static md:border-0 md:p-0 md:shadow-none md:gap-2 md:mt-4 md:grid-cols-5 lg:grid-cols-1"
        aria-label="Разделы"
      >
        {LINKS.map((link) => (
          <a
            key={link.view}
            href={link.href}
            aria-controls={link.section}
            aria-current={link.view === view ? 'location' : undefined}
            className="min-w-0 min-h-11 flex flex-col md:flex-row items-center justify-center lg:justify-start gap-1 md:gap-2 px-2 lg:px-4 py-2 rounded-sm text-on-surface-variant no-underline text-caption md:text-body font-medium aria-[current=location]:text-secondary aria-[current=location]:bg-surface-container-high hover:bg-primary-container hover:text-on-primary-container! focus-visible:outline-2 focus-visible:outline-secondary focus-visible:outline-offset-2"
          >
            <Icon>{link.icon}</Icon>
            <span>{VIEW_TITLES[link.view]}</span>
          </a>
        ))}
      </nav>
      <div className="mt-auto pt-12 text-on-surface-variant text-label hidden lg:block">
        <span className="inline-block w-2 h-2 rounded-xs bg-success mr-2" aria-hidden="true" />
        {' '}Только на устройстве
        <p className="text-on-surface-variant text-label leading-[1.8] mb-0">
          Ваши данные остаются
          <br />
          в этом браузере
        </p>
      </div>
    </aside>
  )
}

export default Sidebar
