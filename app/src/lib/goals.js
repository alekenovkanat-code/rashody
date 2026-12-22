import { validDate, validMonth } from './dates.js'
import { formatTotal, goalAmountError, wholeAmountToMinor } from './money.js'

// Цели копилки хранятся отдельно от трат, чтобы старая страница работала как раньше
export const GOALS_KEY = 'rashody.goals.v1'
export const MAX_GOALS = 3
export const MAX_GOAL_NAME = 50

// Проверяет, что сумма — целое число тиынов больше нуля
function validMinor(minor) {
  return Number.isSafeInteger(minor) && minor > 0
}

// Проверяет запись копилки: дата и сумма в тиынах; снятие — со знаком минус
function validMove(move) {
  return typeof move === 'object' && move !== null && typeof move.date === 'string' && validDate(move.date)
    && Number.isSafeInteger(move.minor) && move.minor !== 0
}

// Проверяет одну цель из хранилища
function validGoal(goal) {
  return typeof goal === 'object' && goal !== null
    && typeof goal.id === 'string' && goal.id !== ''
    && typeof goal.name === 'string' && goal.name.trim() !== '' && goal.name.length <= MAX_GOAL_NAME
    && validMinor(goal.minor)
    && typeof goal.deadline === 'string' && validMonth(goal.deadline)
    && Array.isArray(goal.deposits) && goal.deposits.every(validMove)
    && goal.deposits.reduce((sum, move) => sum + move.minor, 0) >= 0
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

// Считает, сколько отложено на цель
export function getSaved(goal) {
  return goal.deposits.reduce((sum, move) => sum + move.minor, 0)
}

// Считает месяцы от текущего до месяца цели включительно; 0 — срок прошёл
function monthsLeft(currentMonth, deadline) {
  const [fromYear, fromMonth] = currentMonth.split('-').map(Number)
  const [toYear, toMonth] = deadline.split('-').map(Number)
  return Math.max((toYear - fromYear) * 12 + toMonth - fromMonth + 1, 0)
}

// Готовит план цели: отложено, доля для полосы, остаток и сумма в месяц в целых тенге с округлением вверх
export function getGoalPlan(goal, currentMonth) {
  const saved = getSaved(goal)
  const remaining = Math.max(goal.minor - saved, 0)
  const months = monthsLeft(currentMonth, goal.deadline)
  const perMonth = remaining > 0 && months > 0 ? Math.ceil(remaining / months / 100) * 100 : 0
  return { saved, remaining, months, perMonth, share: Math.min(Math.floor((saved / goal.minor) * 100), 100), done: remaining === 0 }
}

// Возвращает подсказку для суммы, которую кладут в копилку или берут из неё
export function moveAmountError(value, kind, saved) {
  const error = goalAmountError(value)
  if (error !== '' || kind !== 'withdraw') return error
  return wholeAmountToMinor(value) > saved ? `Можно взять не больше ${formatTotal(saved)}` : ''
}
