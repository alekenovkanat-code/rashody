import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { CATEGORIES, categoryName } from '../lib/constants.js'
import { BACKUP_META_KEY, STORAGE_KEYS, backupExtras, createDataStore, joinWords, parseBackup } from '../lib/dataStore.js'
import { DEBTS_KEY, announceDebtsChanged, readDebts, writeDebts } from '../lib/debts.js'
import { GOALS_KEY, announceGoalsChanged, readGoals, writeGoals } from '../lib/goals.js'
import { SUBSCRIPTIONS_KEY, announceSubscriptionsChanged, readSubscriptions, writeSubscriptions } from '../lib/subscriptions.js'
import { currentMonth, expenseDateError, formatMonthName, localDate, shiftMonth, validMonth } from '../lib/dates.js'
import { downloadFile } from '../lib/download.js'
import { filterExpenses } from '../lib/summary.js'
import { amountError, formatForInput, newExpenseAmountError, newExpenseCommentError, parseAmount } from '../lib/money.js'

const store = createDataStore()
const NO_ERRORS = { amount: '', date: '', comment: '' }
// scope: 'month' — искать в выбранном месяце, 'all' — во всех месяцах
const NO_FILTERS = { search: '', category: '', tag: '', scope: 'month' }

// Возвращает начальный текст под формой
function initialStatus() {
  return store.getState().storageReadable
    ? ''
    : 'Не удалось прочитать сохраненные траты. Проверьте доступ к хранилищу браузера; данные не перезаписаны.'
}

// Возвращает начальный текст под лимитами
function initialBudgetStatus() {
  return store.getState().budgetReadable
    ? ''
    : 'Не удалось прочитать лимиты. Данные не перезаписаны; сохранение лимитов недоступно. Траты можно добавлять.'
}

// Хранит данные страницы и все действия с тратами, лимитами и копией
export function useRashody({ focusField, openExpenseForm, leaveExpenseForm }) {
  const data = useSyncExternalStore(store.subscribe, store.getState)
  const [chosenMonth, setChosenMonth] = useState(null)
  const [draft, setDraft] = useState(() => ({ amount: '', category: CATEGORIES[0], date: localDate(new Date()), comment: '' }))
  const [errors, setErrors] = useState(NO_ERRORS)
  const [editing, setEditing] = useState(null)
  // Полная форма открывается по кнопке, при изменении, повторе и по прямой ссылке
  const [isFormOpen, setIsFormOpen] = useState(() => window.location.hash === '#add-expense')
  const [status, setStatus] = useState(initialStatus)
  // Месяц, в который сохранили трату из формы, и текст подсказки о нём; null — подсказки нет.
  // Кнопка «Показать …» видна, пока под формой этот текст: любое действие, меняющее текст, убирает и её
  const [savedHint, setSavedHint] = useState(null)
  const [filters, setFilters] = useState(NO_FILTERS)
  const [deleted, setDeleted] = useState(null)
  const [quickAdded, setQuickAdded] = useState(null)
  const [budgetStatus, setBudgetStatus] = useState(initialBudgetStatus)
  // Новый номер пересоздаёт поля лимитов с сохранёнными суммами
  const [limitsVersion, setLimitsVersion] = useState(0)
  const [backupStatus, setBackupStatus] = useState('')
  const [backupMetaError, setBackupMetaError] = useState('')
  const [pendingImport, setPendingImport] = useState(null)
  const importRequest = useRef(0)
  const [today, setToday] = useState(() => localDate(new Date()))
  const month = chosenMonth || today.slice(0, 7)

  // Сбрасывает изменение траты, очищает сумму и комментарий и закрывает форму
  function resetForm(changes = {}) {
    setIsFormOpen(false)
    leaveExpenseForm()
    setEditing(null)
    setErrors(NO_ERRORS)
    setDraft((current) => ({ ...current, amount: '', comment: '', ...changes }))
  }

  // Отменяет загрузку резервной копии
  function cancelImport() {
    importRequest.current += 1
    setPendingImport(null)
  }

  // Пересоздаёт поля лимитов
  function resetLimits() {
    setLimitsVersion((version) => version + 1)
  }

  // Подхватывает изменения, сделанные в другой вкладке
  function syncStorage() {
    const result = store.sync()
    if (result === 'same') return
    resetLimits()
    if (result === 'broken') {
      setStatus('Хранилище изменилось, но прочитать его не удалось. Сохранение отключено; восстановите корректную копию.')
      return
    }
    resetForm({ category: CATEGORIES[0] })
    setFilters(NO_FILTERS)
    setDeleted(null)
    cancelImport()
    setBudgetStatus('')
    setStatus('Данные обновлены из другой вкладки. Незавершенное изменение отменено; проверьте записи перед повторным сохранением.')
  }

  // Сохраняет траты и лимиты; возвращает false, если не получилось
  function persist(expenses, budgets) {
    if (store.isOutdated()) {
      syncStorage()
      return false
    }
    try {
      store.save(expenses, budgets)
      return true
    } catch {
      return false
    }
  }

  // Сохраняет новый список трат
  function saveExpenses(expenses) {
    if (!data.storageReadable) return false
    if (persist(expenses, data.budgets)) return true
    setStatus('Трата не сохранена. Проверьте сообщения о хранилище и изменения в другой вкладке, затем повторите.')
    return false
  }

  useEffect(() => {
    // Обновляет дату, когда наступил новый день
    function refreshToday() {
      setToday(localDate(new Date()))
    }
    // Обновляет данные при возвращении на страницу
    function handleReturn() {
      if (document.hidden) return
      syncStorage()
      refreshToday()
    }
    // Обновляет данные при изменении в другой вкладке
    function handleStorage(event) {
      if (event.key !== null && !STORAGE_KEYS.includes(event.key)) return
      if (event.key === BACKUP_META_KEY || event.key === null) setBackupMetaError('')
      syncStorage()
    }
    const timer = setInterval(refreshToday, 60000)
    window.addEventListener('focus', handleReturn)
    document.addEventListener('visibilitychange', handleReturn)
    window.addEventListener('storage', handleStorage)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', handleReturn)
      document.removeEventListener('visibilitychange', handleReturn)
      window.removeEventListener('storage', handleStorage)
    }
    // syncStorage меняет только состояние и хранилище, поэтому подписка нужна один раз
    // oxlint-disable-next-line react/exhaustive-deps
  }, [])

  // Показывает указанный месяц
  function changeMonth(nextMonth) {
    if (!validMonth(nextMonth)) {
      setStatus('Выберите корректный месяц.')
      return
    }
    const now = localDate(new Date())
    const isCurrent = nextMonth === now.slice(0, 7)
    setToday(now)
    setChosenMonth(isCurrent ? null : nextMonth)
    // Начатая в открытой форме трата остаётся при смене месяца
    if (isFormOpen && (editing || draft.amount.trim() !== '' || draft.comment.trim() !== '')) {
      setStatus('Показан выбранный месяц. Введённое в форме осталось, проверьте дату.')
      return
    }
    const date = isCurrent ? now : `${nextMonth}-01`
    if (isFormOpen) setDraft((current) => ({ ...current, date }))
    else resetForm({ date })
    setStatus('Показан выбранный месяц.')
  }

  // Показывает соседний месяц
  function moveMonth(direction) {
    const nextMonth = shiftMonth(month, direction)
    if (nextMonth) changeMonth(nextMonth)
  }

  // Меняет поле формы и убирает ошибку, если новая трата исправлена
  function changeDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
    if (field === 'date' && expenseDateError(value) === '') setErrors((current) => ({ ...current, date: '' }))
    if (editing) return
    if (field === 'amount' && newExpenseAmountError(value) === '') setErrors((current) => ({ ...current, amount: '' }))
    if (field === 'comment' && newExpenseCommentError(value) === '') setErrors((current) => ({ ...current, comment: '' }))
  }

  // Показывает ошибку под суммой
  function showAmountError(message) {
    setErrors((current) => ({ ...current, amount: message }))
  }

  // Добавляет категорию и выбирает её, сохраняя остальные поля траты.
  function addCategory(name) {
    const existing = data.categories.find((category) => category.toLocaleLowerCase('ru-RU') === name.toLocaleLowerCase('ru-RU')
      || categoryName(category).toLocaleLowerCase('ru-RU') === name.toLocaleLowerCase('ru-RU'))
    if (existing) {
      changeDraft('category', existing)
      return ''
    }
    try {
      store.addCategory(name)
      changeDraft('category', name)
      return ''
    } catch {
      return 'Не удалось сохранить категорию. Проверьте хранилище и обновите страницу; сохранённые данные не изменены.'
    }
  }

  // Создаёт категорию из подсказки быстрого ввода, не трогая полную форму; возвращает ошибку или пустую строку
  function createCategory(name) {
    try {
      store.addCategory(name)
      return ''
    } catch {
      return 'Не удалось сохранить категорию. Проверьте хранилище и обновите страницу; сохранённые данные не изменены.'
    }
  }

  // Сбрасывает фильтры, если они скрывают новую трату показанного месяца; возвращает пояснение
  function revealExpense(expense, shownMonth) {
    if (filterExpenses([expense], filters.search, filters.category, filters.tag).length > 0) return ''
    // Трату другого месяца сброс всё равно не покажет — поиск остаётся
    if (expense.date.slice(0, 7) !== shownMonth) return ''
    setFilters(NO_FILTERS)
    return ' Фильтры сброшены, чтобы трату было видно.'
  }

  // Возвращает подсказку после сохранения: с месяцем, если трата ушла в другой месяц
  function savedText(wasEditing, otherMonth) {
    if (!otherMonth) return wasEditing ? 'Трата изменена.' : 'Трата добавлена.'
    const name = formatMonthName(otherMonth)
    return wasEditing ? `Трата изменена и перенесена за ${name}.` : `Трата добавлена за ${name}.`
  }

  // Открывает месяц, в который сохранили трату, и ставит курсор в выбор месяца
  function showSavedMonth() {
    if (!savedHint) return
    changeMonth(savedHint.month)
    focusField('selected-month')
  }

  // Проверяет форму и сохраняет новую или изменённую трату
  function submitExpense() {
    const nextErrors = {
      amount: editing ? amountError(draft.amount) : newExpenseAmountError(draft.amount),
      // Прежнюю дату изменяемой траты не проверяем заново: старые записи до 2000 года можно поправить
      date: editing && draft.date === editing.date ? '' : expenseDateError(draft.date),
      comment: editing ? '' : newExpenseCommentError(draft.comment),
    }
    setErrors(nextErrors)
    const wrongField = ['amount', 'date', 'comment'].find((field) => nextErrors[field] !== '')
    if (wrongField) {
      focusField(wrongField)
      return
    }
    if (!data.storageReadable) {
      setStatus('Сохранение недоступно: сначала восстановите доступ к сохраненным данным браузера.')
      return
    }
    const updated = { minor: parseAmount(draft.amount), category: draft.category, date: draft.date, comment: draft.comment.trim() }
    const next = editing ? data.expenses.map((item) => (item === editing ? updated : item)) : [updated, ...data.expenses]
    if (!saveExpenses(next)) return
    setDeleted(null)
    resetForm()
    const savedTo = updated.date.slice(0, 7)
    // Изменённая трата, которая осталась в своём месяце, никуда не переносилась
    const otherMonth = savedTo === month || (editing && editing.date.slice(0, 7) === savedTo) ? null : savedTo
    const text = savedText(editing !== null, otherMonth) + (editing ? '' : revealExpense(updated, month))
    setSavedHint(otherMonth ? { month: otherMonth, text } : null)
    setStatus(text)
    focusField('quick-entry')
  }

  // Показывает месяц указанной даты
  function showMonthOf(date, now) {
    setChosenMonth(date.slice(0, 7) === now.slice(0, 7) ? null : date.slice(0, 7))
  }

  // Сохраняет трату из быстрой строки и показывает её месяц; без даты — за сегодня; возвращает текст ошибки
  function addQuickExpense({ minor, category, comment, date }) {
    if (!data.storageReadable) return 'Сохранение недоступно: восстановите доступ к данным браузера.'
    const now = localDate(new Date())
    const expense = { minor, category, date: date ?? now, comment }
    if (!saveExpenses([expense, ...data.expenses])) return 'Трата не сохранена. Проверьте хранилище браузера и повторите.'
    setToday(now)
    showMonthOf(expense.date, now)
    if (!editing) setDraft((current) => ({ ...current, date: now }))
    setDeleted(null)
    setStatus(revealExpense(expense, expense.date.slice(0, 7)).trim())
    setQuickAdded(expense)
    return ''
  }

  // Убирает последнюю быструю запись; возвращает текст ошибки
  function undoQuickExpense() {
    if (!saveExpenses(data.expenses.filter((item) => item !== quickAdded))) return 'Не удалось отменить запись. Повторите ещё раз.'
    if (editing === quickAdded) resetForm()
    setDeleted(null)
    setQuickAdded(null)
    return ''
  }

  // Показывает полную форму и ставит курсор в сумму
  function showForm() {
    setIsFormOpen(true)
    openExpenseForm()
  }

  // Открывает полную форму с данными из быстрой строки; без данных введённое в форме остаётся
  function openQuickDetails(changes) {
    if (isFormOpen && !changes) {
      openExpenseForm()
      return
    }
    const now = localDate(new Date())
    // В прошедшем месяце форма остаётся в нём, в будущем — возвращает к сегодняшнему дню
    const date = changes?.date ?? (month < now.slice(0, 7) ? `${month}-01` : now)
    setToday(now)
    showMonthOf(date <= now ? date : now, now)
    resetForm({ ...changes, date })
    setStatus('')
    showForm()
  }

  // Закрывает форму и отменяет изменение траты
  function cancelEdit() {
    resetForm()
    setStatus('')
    focusField('quick-entry')
  }

  // Заполняет форму для изменения траты
  function startEdit(expense) {
    setEditing(expense)
    setErrors(NO_ERRORS)
    setDraft({ amount: formatForInput(expense.minor), category: expense.category, date: expense.date, comment: expense.comment })
    setStatus('')
    showForm()
  }

  // Заполняет форму копией траты с сегодняшней датой
  function repeatExpense(expense) {
    if (!data.storageReadable) return
    const now = localDate(new Date())
    setToday(now)
    setChosenMonth(null)
    // В «Все месяцы» поиск остаётся: повтор с тем же комментарием и категорией в нём виден
    if (filters.scope !== 'all') setFilters(NO_FILTERS)
    resetForm({ amount: formatForInput(expense.minor), category: expense.category, date: now, comment: expense.comment })
    setStatus('Форма заполнена для новой траты. Проверьте данные и нажмите „Добавить“')
    showForm()
  }

  // Удаляет трату и запоминает её для отмены
  function deleteExpense(expense) {
    // Удаление не меняет текст под формой — убираем подсказку о месяце, иначе кнопка «Показать …» осталась бы
    if (savedHint) setStatus('')
    const index = data.expenses.indexOf(expense)
    if (index < 0 || !saveExpenses(data.expenses.filter((item) => item !== expense))) return
    setDeleted({ expense, index })
    if (editing === expense) resetForm()
    focusField('undo-delete')
  }

  // Возвращает последнюю удалённую трату
  function undoDelete() {
    if (!deleted) return
    const next = [...data.expenses]
    next.splice(deleted.index, 0, deleted.expense)
    if (!saveExpenses(next)) return
    setDeleted(null)
    setStatus('Трата восстановлена.')
    focusField('quick-entry')
  }

  // Сохраняет лимит категории; minor равен null — убирает его
  function saveLimit(category, minor) {
    if (!chosenMonth && currentMonth() !== month) {
      setToday(localDate(new Date()))
      setBudgetStatus('Начался новый месяц. Задайте лимит заново.')
      return false
    }
    if (!data.budgetReadable) return false
    const limits = { ...data.budgets[month] }
    if (minor === null) delete limits[category]
    else limits[category] = minor
    if (!persist(data.expenses, { ...data.budgets, [month]: limits })) {
      setBudgetStatus('Лимит не сохранен. Проверьте доступ к хранилищу и изменения в другой вкладке, затем повторите.')
      return false
    }
    setBudgetStatus(`Лимит «${categoryName(category)}» ${minor === null ? 'убран' : 'сохранен'}.`)
    return true
  }

  // Переносит недостающие лимиты из прошлого месяца
  function copyBudget() {
    if (!data.budgetReadable) {
      setBudgetStatus('Сначала восстановите доступ к данным бюджета.')
      return
    }
    const source = data.budgets[shiftMonth(month, -1)] || {}
    const limits = { ...data.budgets[month] }
    const missing = data.categories.filter((category) => limits[category] === undefined && source[category] !== undefined)
    if (missing.length === 0) {
      setBudgetStatus('Нет лимитов для переноса. Заданные лимиты не меняются.')
      return
    }
    for (const category of missing) limits[category] = source[category]
    if (!persist(data.expenses, { ...data.budgets, [month]: limits })) {
      setBudgetStatus('Не удалось сохранить перенос. Лимиты не изменены.')
      return
    }
    resetLimits()
    setBudgetStatus(`Лимитов перенесено: ${missing.length}. Уже заданные суммы сохранены.`)
  }

  // Собирает текст резервной копии и имя файла; null — данные не прочитались, неполная копия не создаётся
  function prepareBackup() {
    syncStorage()
    const { expenses, budgets, categories, storageReadable, budgetReadable } = store.getState()
    const { goals, readable: goalsReadable } = readGoals()
    const { debts, readable: debtsReadable } = readDebts()
    const { subscriptions, readable: subscriptionsReadable } = readSubscriptions()
    if (!storageReadable || !budgetReadable || !goalsReadable || !debtsReadable || !subscriptionsReadable) {
      setBackupStatus('Не удалось прочитать все данные. Неполная копия не создана.')
      return null
    }
    return { text: JSON.stringify({ version: 1, expenses, budgets, categories, goals, debts, subscriptions }, null, 2), fileName: `rashody-${localDate(new Date())}.json` }
  }

  // Запоминает дату и состояние данных последней копии
  function markBackupDone(errorText) {
    try {
      store.markBackup()
      setBackupMetaError('')
    } catch {
      setBackupMetaError(errorText)
    }
  }

  // Готовит и скачивает резервную копию
  function exportBackup() {
    const backup = prepareBackup()
    if (!backup) return
    downloadFile(backup.text, backup.fileName, 'application/json')
    setBackupStatus('Копия подготовлена. Проверьте папку загрузок.')
    markBackupDone('Не удалось сохранить отметку копии. Состояние копии неизвестно; проверьте папку загрузок.')
  }

  // Отправляет ту же копию через системное окно «Поделиться»; закрытое без выбора окно — не ошибка
  async function shareBackup() {
    const backup = prepareBackup()
    if (!backup) return
    setBackupStatus('')
    try {
      const file = new File([backup.text], backup.fileName, { type: 'application/json' })
      await navigator.share({ files: [file], title: 'Копия «Расходы»' })
    } catch (error) {
      if (error?.name !== 'AbortError') setBackupStatus('Не получилось поделиться. Скачайте копию файлом.')
      return
    }
    setBackupStatus('Копия отправлена.')
    markBackupDone('Не удалось сохранить отметку копии. Состояние копии неизвестно; проверьте, дошёл ли файл.')
  }

  // Читает выбранный файл и показывает, что в нём
  async function chooseBackupFile(file) {
    cancelImport()
    const request = importRequest.current
    setBackupStatus('')
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      setBackupStatus('Выберите копию размером до 10 МБ.')
      return
    }
    try {
      const backup = parseBackup(await file.text())
      if (request === importRequest.current) setPendingImport(backup)
    } catch {
      if (request === importRequest.current) setBackupStatus('Не удалось прочитать копию. Нужен JSON этой страницы с корректными суммами, датами и бюджетами.')
    }
  }

  // Заменяет цели копилки целями из копии; возвращает, как вернуть прежние при ошибке
  function replaceGoals(goals) {
    if (goals === null) return () => {}
    const previous = localStorage.getItem(GOALS_KEY)
    writeGoals(goals)
    return () => (previous === null ? localStorage.removeItem(GOALS_KEY) : localStorage.setItem(GOALS_KEY, previous))
  }

  // Заменяет долги долгами из копии; возвращает, как вернуть прежние при ошибке
  function replaceDebts(debts) {
    if (debts === null) return () => {}
    const previous = localStorage.getItem(DEBTS_KEY)
    writeDebts(debts)
    return () => (previous === null ? localStorage.removeItem(DEBTS_KEY) : localStorage.setItem(DEBTS_KEY, previous))
  }

  // Заменяет подписки подписками из копии; возвращает, как вернуть прежние при ошибке
  function replaceSubscriptions(subscriptions) {
    if (subscriptions === null) return () => {}
    const previous = localStorage.getItem(SUBSCRIPTIONS_KEY)
    writeSubscriptions(subscriptions)
    return () => (previous === null ? localStorage.removeItem(SUBSCRIPTIONS_KEY) : localStorage.setItem(SUBSCRIPTIONS_KEY, previous))
  }

  // Заменяет все данные данными из копии
  function confirmImport() {
    if (!pendingImport) return
    let restoreGoals = () => {}
    let restoreDebts = () => {}
    let restoreSubscriptions = () => {}
    try {
      restoreGoals = replaceGoals(pendingImport.goals)
      restoreDebts = replaceDebts(pendingImport.debts)
      restoreSubscriptions = replaceSubscriptions(pendingImport.subscriptions)
      store.replaceAll(pendingImport.expenses, pendingImport.budgets, pendingImport.categories)
    } catch {
      try {
        restoreGoals()
        restoreDebts()
        restoreSubscriptions()
      } catch {
        // Прежние цели, долги или подписки вернуть не удалось; хранилище недоступно
      }
      setBackupStatus('Не удалось восстановить копию. Текущие данные не изменены.')
      return
    }
    if (pendingImport.goals !== null) announceGoalsChanged()
    if (pendingImport.debts !== null) announceDebtsChanged()
    if (pendingImport.subscriptions !== null) announceSubscriptionsChanged()
    resetForm({ category: CATEGORIES[0] })
    setFilters(NO_FILTERS)
    setDeleted(null)
    cancelImport()
    resetLimits()
    setStatus('')
    setBudgetStatus('')
    setBackupStatus(`${joinWords(['Расходы', 'категории', 'бюджеты', ...backupExtras(pendingImport)])} восстановлены.`)
  }

  return {
    data, month, today, changeMonth, moveMonth,
    draft, errors, editing, status, isFormOpen,
    // Кнопка «Показать …» нужна, пока месяц сохранённой траты не открыт
    savedMonth: savedHint && savedHint.text === status && savedHint.month !== month ? savedHint.month : null, showSavedMonth,
    changeDraft, showAmountError, submitExpense, cancelEdit, addCategory, createCategory,
    filters, setFilters, deleted, startEdit, repeatExpense, deleteExpense, undoDelete,
    // Изменённую или удалённую запись отменить уже нельзя
    quickAdded: data.expenses.includes(quickAdded) ? quickAdded : null, addQuickExpense, undoQuickExpense, openQuickDetails,
    budgetStatus, limitsVersion, saveLimit, copyBudget,
    backupStatus, backupMetaError, pendingImport, exportBackup, shareBackup, chooseBackupFile, confirmImport, cancelImport,
  }
}
