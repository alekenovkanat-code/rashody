import { validMonth } from './dates.js'
import { goalAmountError, wholeAmountToMinor } from './money.js'

// Цели копилки хранятся отдельно от трат, чтобы старая страница работала как раньше
export const GOALS_KEY = 'rashody.goals.v1'
export const MAX_GOALS = 3
export const MAX_GOAL_NAME = 50

// Проверяет, что сумма — целое число тиынов больше нуля
function validMinor(minor) {
  return Number.isSafeInteger(minor) && minor > 0
}

// Проверяет одну цель из хранилища
function validGoal(goal) {
  return typeof goal === 'object' && goal !== null
    && typeof goal.id === 'string' && goal.id !== ''
    && typeof goal.name === 'string' && goal.name.trim() !== '' && goal.name.length <= MAX_GOAL_NAME
    && validMinor(goal.minor)
    && typeof goal.deadline === 'string' && validMonth(goal.deadline)
    && Array.isArray(goal.deposits)
}

// Проверяет список целей из хранилища или резервной копии
export function validGoals(goals) {
  return Array.isArray(goals) && goals.length <= MAX_GOALS && goals.every(validGoal)
}

// Читает цели; readable: false — данные повреждены или хранилище недоступно
export function readGoals() {
  try {
    const text = localStorage.getItem(GOALS_KEY)
    if (text === null) return { goals: [], readable: true }
    const goals = JSON.parse(text)
    return validGoals(goals) ? { goals, readable: true } : { goals: [], readable: false }
  } catch {
    return { goals: [], readable: false }
  }
}

// Записывает цели; при ошибке хранилища бросает исключение
export function writeGoals(goals) {
  localStorage.setItem(GOALS_KEY, JSON.stringify(goals))
}

// Проверяет поля новой цели и возвращает подсказки; пустые строки — ошибок нет
export function goalDraftErrors(draft, currentMonth) {
  const name = draft.name.trim()
  let deadline = ''
  if (!validMonth(draft.deadline)) deadline = 'Выберите месяц'
  else if (draft.deadline < currentMonth) deadline = 'Месяц не должен быть в прошлом'
  return {
    name: name === '' ? 'Введите название' : name.length > MAX_GOAL_NAME ? `Название не длиннее ${MAX_GOAL_NAME} символов` : '',
    amount: goalAmountError(draft.amount),
    deadline,
  }
}

// Создаёт цель из проверенных полей формы
export function createGoal(draft, today) {
  const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  return { id, name: draft.name.trim(), minor: wholeAmountToMinor(draft.amount), deadline: draft.deadline, created: today, deposits: [] }
}
