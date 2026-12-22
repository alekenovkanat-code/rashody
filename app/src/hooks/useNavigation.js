import { useEffect, useRef, useState } from 'react'

const FORM_HASH = '#add-expense'

// Какой раздел открывает каждая ссылка; остальные ссылки ведут в «Траты»
const VIEW_BY_HASH = {
  '#overview': 'overview',
  '#budget-section': 'budget',
  '#debts-section': 'budget',
  '#report-section': 'report',
  '#more-section': 'more',
  '#backup-section': 'more',
  '#feedback-section': 'more',
}

// Ссылки на блок внутри раздела: страница прокручивается к самому блоку
const BLOCK_HASHES = ['#debts-section']

// Ссылки на целый раздел: страница открывается с начала, чтобы была видна строка быстрого ввода
const SECTION_HASHES = ['#overview', '#history-section', '#budget-section', '#report-section', '#more-section']

// Прокручивает страницу к элементу без анимации
function scrollToElement(id) {
  document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' })
}

// Переключает разделы по ссылке в адресе и управляет фокусом
export function useNavigation() {
  const [navigation, setNavigation] = useState({ hash: window.location.hash, changed: false })
  const [focusRequest, setFocusRequest] = useState(null)
  // Куда прокрутить после перехода вместо начала раздела
  const scrollTarget = useRef(null)

  useEffect(() => {
    // Обрабатывает меню, прямые ссылки и кнопки браузера назад и вперёд
    function handleHashChange() {
      setNavigation({ hash: window.location.hash, changed: true })
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  // Прокрутка и фокус — после того, как нужный раздел появился на экране
  useEffect(() => {
    if (!navigation.changed) {
      if (!SECTION_HASHES.includes(navigation.hash)) {
        if (navigation.hash) scrollToElement(navigation.hash.slice(1))
        return
      }
      // Браузер сам прокручивает к адресу после загрузки, поэтому возвращаемся к началу после него
      const showTop = () => requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      showTop()
      if (document.readyState === 'complete') return
      window.addEventListener('load', showTop, { once: true })
      return () => window.removeEventListener('load', showTop)
    }
    // Ссылки на блок внутри раздела прокручивают прямо к нему, разделы — в самый верх, чтобы меню сверху оставалось видно
    const target = scrollTarget.current ?? (navigation.hash === FORM_HASH ? 'add-expense' : BLOCK_HASHES.includes(navigation.hash) ? navigation.hash.slice(1) : null)
    if (target) scrollToElement(target)
    else window.scrollTo({ top: 0, behavior: 'instant' })
    scrollTarget.current = null
    if (navigation.hash === FORM_HASH) document.getElementById('amount').focus()
  }, [navigation])

  useEffect(() => {
    if (!focusRequest) return
    if (focusRequest.scrollTo) scrollToElement(focusRequest.scrollTo)
    document.getElementById(focusRequest.id)?.focus()
  }, [focusRequest])

  // Ставит курсор в поле после обновления страницы
  function focusField(id) {
    setFocusRequest({ id })
  }

  // Открывает форму траты и ставит курсор в сумму
  function openExpenseForm() {
    if (window.location.hash !== FORM_HASH) window.location.hash = FORM_HASH
    else setFocusRequest({ id: 'amount', scrollTo: 'add-expense' })
  }

  // Убирает адрес закрытой формы, чтобы она не открылась после F5
  function leaveExpenseForm() {
    if (window.location.hash === FORM_HASH) window.history.replaceState(null, '', '#history-section')
  }

  // Открывает «Траты» сразу на списке записей
  function openHistory() {
    scrollTarget.current = 'history-section'
    window.location.hash = '#history-section'
  }

  return { view: VIEW_BY_HASH[navigation.hash] || 'expenses', focusField, openExpenseForm, leaveExpenseForm, openHistory }
}
