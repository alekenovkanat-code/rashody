import { mergeCategories, validCategory } from './categories.js'
import { validDate, validMonth } from './dates.js'
import { validDebts } from './debts.js'
import { validGoals } from './goals.js'
import { validSubscriptions } from './subscriptions.js'

// Ключи и формат данных те же, что у старой страницы
const DATA_KEY = 'rashody.data.v1'
const EXPENSES_KEY = 'rashody.expenses.v1'
const BUDGETS_KEY = 'rashody.budgets.v1'
export const BACKUP_META_KEY = 'rashody.backup-meta.v1'
export const STORAGE_KEYS = [DATA_KEY, EXPENSES_KEY, BUDGETS_KEY, BACKUP_META_KEY]

// Проверяет, что значение — обычный объект
function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

// Проверяет сумму в тиынах
function validMinor(minor) {
  return Number.isSafeInteger(minor) && minor > 0
}

// Проверяет список трат
function validExpenses(items) {
  return Array.isArray(items) && items.every((item) => item && validMinor(item.minor) && validCategory(item.category)
    && typeof item.date === 'string' && validDate(item.date) && typeof item.comment === 'string')
}

// Проверяет месяцы и суммы лимитов
function validBudgets(items) {
  return isObject(items) && Object.entries(items).every(([month, limits]) => validMonth(month) && isObject(limits)
    && Object.entries(limits).every(([category, minor]) => validCategory(category) && validMinor(minor)))
}

// Проверяет версию и содержимое резервной копии
function validBackup(data) {
  return isObject(data) && data.version === 1 && validExpenses(data.expenses) && validBudgets(data.budgets)
    && (data.categories === undefined || (Array.isArray(data.categories) && data.categories.every(validCategory)))
}

// Собирает категории из списка, трат и лимитов, включая старые снимки без списка.
function snapshotCategories(data) {
  return mergeCategories([...(data.categories ?? []), ...data.expenses.map((expense) => expense.category),
    ...Object.values(data.budgets).flatMap((limits) => Object.keys(limits))])
}

// Возвращает отметку изменения данных или null
function getRevision(data) {
  return typeof data.revision === 'string' ? data.revision : null
}

// Проверяет прочитанную копию и берёт из неё только нужные поля
export function parseBackup(text) {
  const data = JSON.parse(text)
  if (!validBackup(data)) throw new Error('Invalid backup')
  if (data.goals !== undefined && !validGoals(data.goals)) throw new Error('Invalid goals')
  if (data.debts !== undefined && !validDebts(data.debts)) throw new Error('Invalid debts')
  if (data.subscriptions !== undefined && !validSubscriptions(data.subscriptions)) throw new Error('Invalid subscriptions')
  return {
    // null — в копии нет целей (старая копия): текущие цели не меняются
    goals: data.goals === undefined ? null : data.goals,
    // null — в копии нет долгов (старая копия): текущие долги не меняются
    debts: data.debts === undefined ? null : data.debts,
    // null — в копии нет подписок (старая копия): текущие подписки не меняются
    subscriptions: data.subscriptions === undefined ? null : data.subscriptions,
    categories: snapshotCategories(data),
    expenses: data.expenses.map(({ minor, category, date, comment }) => ({ minor, category, date, comment })),
    budgets: Object.fromEntries(Object.entries(data.budgets).map(([month, limits]) => [month, { ...limits }])),
  }
}

// Читает состояние хранилища для сравнения
function readVersion() {
  try {
    return JSON.stringify([DATA_KEY, EXPENSES_KEY, BUDGETS_KEY].map((key) => localStorage.getItem(key)))
  } catch {
    return null
  }
}

// Читает отметку о подготовке резервной копии
function readBackupMeta() {
  try {
    const raw = localStorage.getItem(BACKUP_META_KEY)
    if (raw === null) return { backupMeta: null, backupMetaReadable: true }
    const meta = JSON.parse(raw)
    if (!meta || typeof meta.preparedAt !== 'string' || !Number.isFinite(Date.parse(meta.preparedAt))
      || !(meta.revision === null || typeof meta.revision === 'string')) throw new Error('Invalid backup metadata')
    return { backupMeta: meta, backupMetaReadable: true }
  } catch {
    return { backupMeta: null, backupMetaReadable: false }
  }
}

// Читает общий снимок данных, если он есть
function readSnapshot() {
  try {
    const raw = localStorage.getItem(DATA_KEY)
    if (raw === null) return { snapshot: null, broken: false }
    const snapshot = JSON.parse(raw)
    if (!validBackup(snapshot)) throw new Error('Invalid snapshot')
    return { snapshot, broken: false }
  } catch {
    return { snapshot: null, broken: true }
  }
}

// Читает значение из старого отдельного ключа
function readLegacy(key, validate, emptyValue) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return { value: emptyValue, readable: true }
    const value = JSON.parse(raw)
    if (!validate(value)) throw new Error('Invalid data')
    return { value, readable: true }
  } catch {
    return { value: emptyValue, readable: false }
  }
}

// Загружает данные при открытии страницы
function loadState() {
  const { snapshot, broken } = readSnapshot()
  const meta = readBackupMeta()
  if (snapshot) {
    return { expenses: snapshot.expenses, budgets: snapshot.budgets, categories: snapshotCategories(snapshot), revision: getRevision(snapshot), storageReadable: true, budgetReadable: true, ...meta }
  }
  if (broken) return { expenses: [], budgets: {}, categories: mergeCategories([]), revision: null, storageReadable: false, budgetReadable: false, ...meta }
  const expenses = readLegacy(EXPENSES_KEY, validExpenses, [])
  const budgets = readLegacy(BUDGETS_KEY, validBudgets, {})
  return { expenses: expenses.value, budgets: budgets.value, categories: snapshotCategories({ expenses: expenses.value, budgets: budgets.value }), revision: null, storageReadable: expenses.readable, budgetReadable: budgets.readable, ...meta }
}

// Создаёт хранилище трат и лимитов поверх localStorage
export function createDataStore() {
  let state = loadState()
  let version = readVersion()
  const listeners = new Set()

  // Обновляет состояние и сообщает об этом странице
  function setState(changes) {
    state = { ...state, ...changes }
    for (const listener of listeners) listener()
  }

  // Подписывает страницу на изменения
  function subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  // Сверяет страницу с хранилищем: "same", "updated" или "broken"
  function sync() {
    const nextVersion = readVersion()
    if (nextVersion === version && state.storageReadable && state.budgetReadable) {
      const meta = readBackupMeta()
      if (JSON.stringify(meta) !== JSON.stringify({ backupMeta: state.backupMeta, backupMetaReadable: state.backupMetaReadable })) setState(meta)
      return 'same'
    }
    try {
      if (nextVersion === null) throw new Error('Storage unavailable')
      const [snapshot, oldExpenses, oldBudgets] = JSON.parse(nextVersion)
      const data = snapshot !== null
        ? JSON.parse(snapshot)
        : { version: 1, expenses: JSON.parse(oldExpenses || '[]'), budgets: JSON.parse(oldBudgets || '{}') }
      if (!validBackup(data)) throw new Error('Invalid storage')
      version = nextVersion
      setState({ expenses: data.expenses, budgets: data.budgets, categories: snapshotCategories(data), revision: getRevision(data), storageReadable: true, budgetReadable: true, ...readBackupMeta() })
      return 'updated'
    } catch {
      setState({ storageReadable: false, budgetReadable: false, ...readBackupMeta() })
      return 'broken'
    }
  }

  // Проверяет, изменились ли данные в другой вкладке
  function isOutdated() {
    return readVersion() !== version
  }

  // Сохраняет траты и лимиты; при ошибке записи состояние не меняется
  function save(expenses, budgets) {
    if (!state.budgetReadable && budgets === state.budgets) {
      // Повреждённые лимиты не затираем: пишем только траты
      localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses))
      version = readVersion()
      setState({ expenses })
    } else if (!state.storageReadable && expenses === state.expenses) {
      // Повреждённые траты не затираем: пишем только лимиты
      localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets))
      version = readVersion()
      setState({ budgets })
    } else {
      writeSnapshot(expenses, budgets)
    }
  }

  // Записывает общий снимок данных с новой отметкой изменения
  function writeSnapshot(expenses, budgets, categories = state.categories) {
    const revision = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`
    localStorage.setItem(DATA_KEY, JSON.stringify({ version: 1, expenses, budgets, categories, revision }))
    version = readVersion()
    setState({ expenses, budgets, categories, revision, storageReadable: true, budgetReadable: true })
  }

  // Добавляет категорию одним снимком, не меняя траты и лимиты.
  function addCategory(name) {
    if (!validCategory(name) || !state.storageReadable || !state.budgetReadable || isOutdated()) {
      throw new Error('Categories unavailable')
    }
    writeSnapshot(state.expenses, state.budgets, mergeCategories([...state.categories, name]))
  }

  // Запоминает, что копия текущих данных подготовлена
  function markBackup() {
    localStorage.setItem(BACKUP_META_KEY, JSON.stringify({ preparedAt: new Date().toISOString(), revision: state.revision }))
    setState(readBackupMeta())
  }

  return { getState: () => state, subscribe, sync, isOutdated, save, replaceAll: writeSnapshot, markBackup, addCategory }
}

// Соединяет слова через запятую и «и» перед последним: «траты, категории и бюджеты»
export function joinWords(words) {
  return words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} и ${words.at(-1)}`
}

// Перечисляет, что кроме трат есть в копии: цели копилки, долги и подписки
export function backupExtras(backup) {
  return [backup.goals === null ? '' : 'цели копилки', backup.debts === null ? '' : 'долги', backup.subscriptions === null ? '' : 'подписки'].filter(Boolean)
}

// Перечисляет, чего нет в старой копии: эти данные останутся прежними
export function backupMissing(backup) {
  return [backup.goals === null ? 'цели копилки' : '', backup.debts === null ? 'долги' : '', backup.subscriptions === null ? 'подписки' : ''].filter(Boolean)
}
