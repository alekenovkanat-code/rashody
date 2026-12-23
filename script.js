"use strict";

const tips = [
  "Записывайте траты каждый день.",
  "Учитывайте даже небольшие покупки.",
  "Проверяйте расходы за неделю.",
  "Задавайте лимиты по категориям.",
  "Добавляйте заметки к необычным тратам.",
  "Сравнивайте расходы с бюджетом.",
  "Сохраняйте резервные копии данных.",
  "Используйте фильтры для анализа трат.",
  "Делитесь данными с друзьями.",
  "Используйте статистику для принятия решений.",
  "Следите за трендами в расходах.",
  "Используйте графики для визуализации трат."

];
let tipIndex = 0;

// Показывает приветствие по текущему часу и случайный совет об учёте расходов.
function showGreeting() {
  const hour = new Date().getHours();
  let greeting;

  if (hour < 12) {
    greeting = "Доброе утро";
  } else if (hour < 18) {
    greeting = "Добрый день";
  } else {
    greeting = "Добрый вечер";
  }

  tipIndex = Math.floor(Math.random() * tips.length);

  document.querySelector("#greeting").textContent = greeting;
  document.querySelector("#daily-tip").textContent = "Совет дня: " + tips[tipIndex];
}

// Показывает следующий совет, после последнего возвращается к первому.
function showNextTip() {
  tipIndex = tipIndex + 1;
  if (tipIndex >= tips.length) {
    tipIndex = 0;
  }
  document.querySelector("#daily-tip").textContent = "Совет дня: " + tips[tipIndex];
}

showGreeting();
document.querySelector("#next-tip").addEventListener("click", showNextTip);
const reportContent = document.querySelector("#report-content");
const toggleReportButton = document.querySelector("#toggle-report");

// Сворачивает или разворачивает содержимое отчёта за месяц.
function toggleMonthlyReport() {
  if (reportContent.hidden === false) {
    reportContent.hidden = true;
    toggleReportButton.textContent = "Развернуть";
    toggleReportButton.setAttribute("aria-expanded", "false");
  } else {
    reportContent.hidden = false;
    toggleReportButton.textContent = "Свернуть";
    toggleReportButton.setAttribute("aria-expanded", "true");
  }
}

toggleReportButton.addEventListener("click", toggleMonthlyReport);
const THEME_KEY = "rashody.theme.v1";
const themeButtons = document.querySelectorAll("[data-theme-choice]");
const themeStatus = document.querySelector("#theme-status");

// Отмечает кнопку выбранной темы.
function updateThemeButtons() {
  for (const button of themeButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.themeChoice === document.documentElement.dataset.theme));
  }
}

updateThemeButtons();
if (document.documentElement.dataset.themeStorageError === "true") {
  themeStatus.textContent = "Не удалось прочитать выбор темы. Сейчас включена тёмная.";
}
for (const button of themeButtons) {
  // Применяет и сохраняет выбранную тему.
  button.addEventListener("click", () => {
    const theme = button.dataset.themeChoice;
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="color-scheme"]').content = theme;
    updateThemeButtons();
    try {
      localStorage.setItem(THEME_KEY, theme);
      themeStatus.textContent = "";
      delete document.documentElement.dataset.themeStorageError;
    } catch {
      themeStatus.textContent = "Тема изменена. Не удалось сохранить выбор после закрытия страницы.";
    }
  });
}

// Показывает выбранный раздел, сохраняя формы и введённые значения.
function updateNavigation() {
  const target = document.getElementById(window.location.hash.slice(1));
  const activeView = target?.closest("[data-view]") || document.getElementById("expenses-view");
  const titles = { overview: "Обзор", expenses: "Траты", budget: "Бюджет", report: "Отчёт", more: "Ещё" };
  for (const view of document.querySelectorAll("[data-view]")) {
    view.hidden = view !== activeView;
  }
  document.getElementById("page-title").textContent = titles[activeView.dataset.view];
  for (const link of document.querySelectorAll(".section-nav a")) {
    if (link.dataset.viewTarget === activeView.dataset.view) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

// Обрабатывает переходы меню, прямые ссылки и кнопки назад и вперёд.
function handleSectionNavigation() {
  updateNavigation();
  document.getElementById("app-main").scrollIntoView({ block: "start", behavior: "instant" });
  if (window.location.hash === "#overview") render();
  if (window.location.hash === "#add-expense") document.getElementById("amount").focus();
}

// Открывает существующую форму изменения или повтора траты.
function openExpenseForm() {
  if (window.location.hash !== "#add-expense") window.location.hash = "#add-expense";
  updateNavigation();
  document.getElementById("add-expense").scrollIntoView({ block: "start", behavior: "instant" });
}

// Переводит фокус к содержимому, оставляя открытым текущий раздел.
function skipToContent(event) {
  event.preventDefault();
  document.getElementById("app-main").focus();
}

// Возвращает курсор в сумму, если адрес формы уже открыт и hashchange не сработает.
function handleQuickAdd(event) {
  if (window.location.hash === "#add-expense") {
    event.preventDefault();
    openExpenseForm();
    document.getElementById("amount").focus();
  }
}

document.getElementById("skip-link").addEventListener("click", skipToContent);
document.getElementById("quick-add").addEventListener("click", handleQuickAdd);
window.addEventListener("hashchange", handleSectionNavigation);
updateNavigation();

const STORAGE_KEY = "rashody.expenses.v1";
const categories = ["Еда", "Транспорт", "Жилье", "Другое"];
const BUDGET_KEY = "rashody.budgets.v1";
const DATA_KEY = "rashody.data.v1";
const BACKUP_META_KEY = "rashody.backup-meta.v1";
let dataRevision = null;
let backupMetaError = "";
let budgets = {};
let budgetReadable = true;
let budgetMonth = "";
let selectedMonth = null;
const limitIndicators = new Map();
const budgetStatus = document.querySelector("#budget-status");
const form = document.querySelector("#expense-form");
const amountInput = document.querySelector("#amount");
const dateInput = document.querySelector("#date");
const categoryInput = document.querySelector("#category");
const commentInput = document.querySelector("#comment");
const commentCounter = document.querySelector("#comment-counter");

// Показывает число введённых символов комментария.
function updateCommentCounter() {
  commentCounter.textContent = commentInput.value.length + " / " + commentInput.maxLength;
}

commentInput.addEventListener("input", updateCommentCounter);
updateCommentCounter();
const status = document.querySelector("#status");
const money = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
let expenses = [];
let storageReadable = true;
let editingExpense = null;
let deletedExpense = null;

// Возвращает местную дату в формате год-месяц-день.
function localDate(date) {
  return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// Проверяет правильность даты.
function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
  const date = new Date(`${value}T12:00:00`);
  return !Number.isNaN(date.getTime()) && localDate(date) === value;
}

// Преобразует корректную сумму в тиыны.
function parseAmount(value) {
  const trimmed = value.trim();
  if (!/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[.,]\d{1,2})?$/.test(trimmed)) return null;
  const normalized = trimmed.replace(/[ \u00a0\u202f]/g, "");
  const [whole, fraction = ""] = normalized.split(/[.,]/);
  const minor = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
  return minor > 0n && minor <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(minor) : null;
}

// Возвращает подсказку для неверной суммы.
function amountError(value) {
  const trimmed = value.trim();
  if (trimmed === "") return "Введите сумму";
  if (!/^-?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[.,]\d+)?$/.test(trimmed)) return "Введите число, например 5 000 или 1 250,50";
  const normalized = trimmed.replace(/[ \u00a0\u202f]/g, "");
  if (normalized.startsWith("-") || !/[1-9]/.test(normalized)) return "Сумма должна быть больше нуля";
  const [, fraction = ""] = normalized.split(/[.,]/);
  if (fraction.length > 2) return "Не больше двух знаков после запятой или точки";
  if (parseAmount(value) === null) return "Сумма слишком большая. Максимум 90 071 992 547 409,91 ₸";
  return "";
}

// Возвращает ошибку суммы новой траты в целых тенге.
function newExpenseAmountError(value) {
  const trimmed = value.trim();
  if (trimmed === "") {
    return "Введите сумму";
  } else if (!/^-?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/.test(trimmed)) {
    return "Введите сумму в целых тенге, например 5 000";
  }
  const amount = Number(trimmed.replace(/[ \u00a0\u202f]/g, ""));
  if (Number.isNaN(amount)) {
    return "Введите сумму в целых тенге, например 5 000";
  } else if (amount <= 0) {
    return "Сумма должна быть больше нуля";
  } else if (!Number.isFinite(amount) || amount > 10000000) {
    return "Сумма не должна превышать 10 000 000 ₸";
  } else if (!Number.isInteger(amount)) {
    return "Введите сумму в целых тенге, например 5 000";
  }
  return "";
}

// Возвращает ошибку слишком длинного комментария новой траты.
function newExpenseCommentError(value) {
  if (value.trim().length > 200) {
    return "Комментарий не должен быть длиннее 200 символов";
  }
  return "";
}

// Форматирует сумму в тиынах для показа в тенге.
function formatMoney(minor) {
  return formatTotal(BigInt(minor));
}

// Форматирует итог с пробелами между тысячами и знаком тенге.
function formatTotal(total) {
  const whole = total / 100n;
  const fraction = Number(total % 100n);
  return `${money.format(whole).replace(/[\u00a0\u202f]/g, " ")}${fraction ? `,${String(fraction).padStart(2, "0")}` : ""} ₸`;
}

// Создаёт значок категории.
function createCategoryIcon(category) {
  const icons = {
    "Еда": ["var(--color-category-food)", "M5 3v7m3-7v7M3 3v5a3 3 0 0 0 6 0V3M6 11v10M17 21V3c-4 3-4 9 0 9"],
    "Транспорт": ["var(--color-category-transport)", "M5 17h14V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2Zm0-9h14M8 17v3m8-3v3M8 13h.01M16 13h.01"],
    "Жилье": ["var(--color-category-home)", "m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8"],
    "Другое": ["var(--color-category-other)", "M4 4h6v6H4Zm10 0h6v6h-6ZM4 14h6v6H4Zm10 0h6v6h-6Z"]
  };
  const [color, path] = icons[category];
  const badge = document.createElement("span");
  badge.className = "category-icon inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-full bg-surface-container-high text-[var(--category-color)]";
  badge.style.setProperty("--category-color", color);
  badge.setAttribute("aria-hidden", "true");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  for (const [name, value] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", class: "w-6 h-6" })) svg.setAttribute(name, value);
  const shape = document.createElementNS("http://www.w3.org/2000/svg", "path");
  shape.setAttribute("d", path);
  svg.append(shape);
  badge.append(svg);
  return badge;
}

// Обновляет расходы, итоги и отчёт на странице.
function render() {
  renderBackupReminder();
  const now = new Date();
  const month = selectedMonth || localDate(now).slice(0, 7);
  const periodDate = new Date(`${month}-01T12:00:00`);
  document.querySelector("#selected-month").value = month;
  document.querySelector("#previous-month").disabled = month === "0001-01";
  document.querySelector("#next-month").disabled = month === "9999-12";
  renderLimits(month, periodDate);
  // Создаёт нулевой итог для каждой категории.
  const totals = new Map(categories.map(category => [category, 0n]));
  for (const expense of expenses) {
    if (expense.date.slice(0, 7) === month) {
      totals.set(expense.category, totals.get(expense.category) + BigInt(expense.minor));
    }
  }
  // Складывает расходы всех категорий.
  const total = [...totals.values()].reduce((sum, value) => sum + value, 0n);
  const limits = Object.values(budgets[month] || {});
  // Складывает лимиты месячного бюджета.
  const budgetTotal = limits.reduce((sum, minor) => sum + BigInt(minor), 0n);
  document.querySelector("#budget-total").textContent = !budgetReadable
    ? "Бюджет недоступен"
    : limits.length ? `Общий бюджет: ${formatTotal(budgetTotal)}` : "Бюджет не задан";
  const budgetCount = document.querySelector("#budget-count");
  budgetCount.hidden = !budgetReadable;
  budgetCount.textContent = `Лимиты заданы: ${limits.length} из 4`;
  document.querySelector("#budget-spent").textContent = `Потрачено: ${formatTotal(total)}`;
  const budgetRemaining = document.querySelector("#budget-remaining");
  const budgetBalance = budgetTotal - total;
  budgetRemaining.hidden = !budgetReadable || limits.length === 0;
  budgetRemaining.className = "text-body m-0 [overflow-wrap:anywhere]" + (budgetBalance < 0n ? " limit-overrun text-error" : "");
  budgetRemaining.textContent = budgetRemaining.hidden ? "" : budgetBalance < 0n
    ? `Перерасход ${formatTotal(-budgetBalance)}`
    : `Осталось ${formatTotal(budgetBalance)}`;
  for (const [category, spent] of totals) {
    const { spending, remaining, progress, usage } = limitIndicators.get(category);
    spending.textContent = `Потрачено: ${formatTotal(spent)}`;
    const limit = budgets[month]?.[category];
    remaining.hidden = limit === undefined;
    progress.hidden = usage.hidden = limit === undefined;
    if (limit !== undefined) {
      const percent = BigInt(limit) > 0n ? spent * 100n / BigInt(limit) : 0n;
      progress.value = Number(percent > 100n ? 100n : percent);
      usage.textContent = `Использовано ${percent}%`;
      progress.setAttribute("aria-label", `Использовано лимита: ${category}`);
    }
    const balance = limit === undefined ? 0n : BigInt(limit) - spent;
    remaining.className = "limit-remaining text-body my-2 [overflow-wrap:anywhere]" + (balance < 0n ? " limit-overrun text-error" : "");
    remaining.textContent = limit === undefined ? "" : balance < 0n
      ? `Перерасход ${formatTotal(-balance)}`
      : `Осталось ${formatTotal(balance)}`;
  }
  document.querySelector("#total").textContent = formatTotal(total);
  document.querySelector("#expenses-month-total").textContent = formatTotal(total);
  renderDashboard(month, total, budgetTotal, limits.length);
  const categoryTotals = document.querySelector("#category-totals");
  categoryTotals.replaceChildren();
  for (const [category, amount] of totals) {
    const row = document.createElement("div");
    row.className = "grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-4 gap-y-2 py-2 border-b border-outline-variant last:border-0";
    const label = document.createElement("dt");
    label.className = "min-w-0 text-body font-medium text-on-surface [overflow-wrap:anywhere]";
    label.textContent = category === "Жилье" ? "Дом" : category;
    const value = document.createElement("dd");
    value.className = "min-w-0 m-0 text-body font-semibold text-right [overflow-wrap:anywhere] tabular-nums";
    value.textContent = formatTotal(amount);
    const share = total > 0n ? Number(amount * 1000n / total) / 10 : 0;
    const percent = document.createElement("span");
    percent.className = "category-share block mt-1 text-on-surface-variant font-normal text-caption";
    percent.textContent = money.format(share) + "%";
    value.append(percent);
    const track = document.createElement("div");
    track.className = "category-track col-span-full h-2 bg-surface-container-high rounded-full overflow-hidden";
    track.setAttribute("aria-hidden", "true");
    const fill = document.createElement("span");
    fill.className = "category-fill h-full block w-[var(--share)] bg-[var(--category-color)] rounded-full";
    const colors = ["var(--color-category-food)", "var(--color-category-transport)", "var(--color-category-home)", "var(--color-category-other)"];
    fill.style.setProperty("--share", share + "%");
    fill.style.setProperty("--category-color", colors[categories.indexOf(category)]);
    track.append(fill);
    row.append(label, value, track);
    categoryTotals.append(row);
  }
  document.querySelector("#month-label").textContent = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(periodDate);
  document.querySelector("#report-month").textContent = document.querySelector("#month-label").textContent;
  document.querySelector("#report-total").textContent = `Итого: ${formatTotal(total)}`;
  // Отбирает категории с расходами.
  const topCategories = [...totals].filter(([, amount]) => amount > 0n)
    // Сортирует категории по убыванию расходов.
    .sort((a, b) => a[1] === b[1] ? 0 : a[1] > b[1] ? -1 : 1).slice(0, 3);
  const reportCategories = document.querySelector("#report-categories");
  reportCategories.replaceChildren();
  document.querySelector("#report-empty").hidden = topCategories.length > 0;
  for (const [category, amount] of topCategories) {
    const item = document.createElement("li");
    item.className = "py-2 border-b border-outline-variant last:border-0 text-body font-medium [overflow-wrap:anywhere]";
    item.textContent = `${category === "Жилье" ? "Дом" : category} — ${formatTotal(amount)}`;
    reportCategories.append(item);
  }
  const previous = previousMonth(month);
  // Отбирает расходы предыдущего месяца.
  const previousTotal = expenses.filter(expense => expense.date.slice(0, 7) === previous)
    // Складывает расходы предыдущего месяца.
    .reduce((sum, expense) => sum + BigInt(expense.minor), 0n);
  const difference = total - previousTotal;
  document.querySelector("#report-comparison").textContent = `Прошлый месяц: ${formatTotal(previousTotal)}. ${difference === 0n ? "Без изменений" : `На ${formatTotal(difference < 0n ? -difference : difference)} ${difference > 0n ? "больше" : "меньше"}`}.`;
  document.querySelector("#report-text").value = [
    `Отчёт за ${document.querySelector("#report-month").textContent}`,
    document.querySelector("#report-total").textContent,
    "Самые затратные категории:",
    // Получает текст каждой категории для отчёта.
    ...(topCategories.length ? [...reportCategories.children].map(item => item.textContent) : ["Расходов нет."]),
    document.querySelector("#report-comparison").textContent
  ].join("\n");
  const query = document.querySelector("#search-expenses").value.trim().toLocaleLowerCase("ru-RU");
  const filterCategory = document.querySelector("#filter-category").value;
  // Отбирает расходы по месяцу, категории и поиску и сортирует их по дате.
  const visibleExpenses = expenses.filter(expense => expense.date.slice(0, 7) === month && (!filterCategory || expense.category === filterCategory) && (!query || expense.comment.toLocaleLowerCase("ru-RU").includes(query))).sort((a, b) => b.date.localeCompare(a.date));
  // Складывает суммы найденных расходов.
  document.querySelector("#found-total").textContent = `Найдено: ${visibleExpenses.length} · ${formatTotal(visibleExpenses.reduce((sum, expense) => sum + BigInt(expense.minor), 0n))}`;
  document.querySelector("#empty").textContent = query || filterCategory ? "По этим условиям трат нет." : "В этом месяце пока нет трат.";
  document.querySelector("#empty").hidden = visibleExpenses.length > 0;
  const list = document.querySelector("#expenses");
  list.replaceChildren();
  let lastDay = "";
  for (const expense of visibleExpenses) {
    if (lastDay !== expense.date) {
      const day = document.createElement("li");
      day.className = "day-heading border-0 pt-4 pb-2";
      const title = document.createElement("h3");
      title.className = "text-on-surface-variant text-label font-medium m-0";
      const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);
      const prefix = expense.date === localDate(now) ? "Сегодня · " : expense.date === localDate(yesterday) ? "Вчера · " : "";
      title.textContent = prefix + expense.date.split("-").reverse().join(".");
      day.append(title); list.append(day); lastDay = expense.date;
    }
    const item = document.createElement("li");
    item.className = "expense-item grid grid-cols-[44px_minmax(0,1fr)] min-[1280px]:grid-cols-[44px_minmax(0,1fr)_auto] items-start gap-2 py-2 border-b border-outline-variant last:border-0";
    const content = document.createElement("div");
    content.className = "min-w-0";
    const heading = document.createElement("div");
    heading.className = "expense-heading flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 text-body";
    const category = document.createElement("span");
    category.className = "min-w-0 font-medium [overflow-wrap:anywhere]";
    category.textContent = expense.category === "Жилье" ? "Дом" : expense.category;
    const amount = document.createElement("strong");
    amount.className = "min-w-0 max-w-full text-title font-bold leading-tight text-right [overflow-wrap:anywhere] tabular-nums";
    amount.textContent = formatMoney(expense.minor);
    heading.append(category, amount);
    const date = document.createElement("time");
    date.className = "expense-date sr-only";
    date.dateTime = expense.date;
    date.textContent = expense.date.split("-").reverse().join(".");
    content.append(heading, date);
    if (expense.comment) {
      const comment = document.createElement("p");
      comment.className = "expense-comment mt-2 mb-0 text-body text-on-surface [overflow-wrap:anywhere] whitespace-pre-wrap";
      comment.textContent = expense.comment;
      content.append(comment);
    }
    const actions = document.createElement("div");
    actions.className = "expense-actions col-span-full min-[1280px]:col-span-1 grid grid-cols-3 gap-2 min-[1280px]:self-center";
    // Задаёт действия повторения, изменения и удаления расхода.
    for (const [title, action] of [["Повторить", () => repeatExpense(expense)], ["Изменить", () => startEdit(expense)], ["Удалить", () => deleteExpense(expense)]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "transition-[transform,filter,background-color] duration-150 enabled:active:scale-[0.98] enabled:active:brightness-90 motion-reduce:transition-none motion-reduce:active:scale-100 secondary min-h-11 min-w-11 max-w-full font-sans leading-normal font-semibold rounded-sm border border-solid px-2 py-2 cursor-pointer whitespace-normal [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-secondary focus-visible:outline-offset-2 disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:border-outline-variant disabled:cursor-not-allowed text-caption" + (title === "Удалить" ? " bg-on-error text-error border-transparent enabled:hover:bg-primary-container enabled:hover:text-on-primary-container enabled:active:bg-on-error enabled:active:text-error" : " bg-surface-container-high text-on-surface border-transparent enabled:hover:bg-primary-container enabled:hover:text-on-primary-container enabled:active:bg-primary enabled:active:text-on-primary");
      button.textContent = title;
      button.disabled = !storageReadable;
      button.addEventListener("click", action);
      actions.append(button);
    }
    item.append(createCategoryIcon(expense.category), content, actions);
    list.append(item);
  }
}

let savedSnapshot = null;
let snapshotBroken = false;
try {
  const raw = localStorage.getItem(DATA_KEY);
  if (raw !== null) { savedSnapshot = JSON.parse(raw); if (!validBackup(savedSnapshot)) throw new Error("Invalid snapshot"); dataRevision = typeof savedSnapshot.revision === "string" ? savedSnapshot.revision : null; }
} catch { snapshotBroken = true; }

try {
  if (snapshotBroken) throw new Error("Invalid snapshot");
  const saved = savedSnapshot ? JSON.stringify(savedSnapshot.expenses) : localStorage.getItem(STORAGE_KEY);
  if (saved !== null) {
    const parsed = JSON.parse(saved);
    // Проверяет поля каждого сохранённого расхода.
    if (!Array.isArray(parsed) || !parsed.every(item => item && Number.isSafeInteger(item.minor) && item.minor > 0 && categories.includes(item.category) && typeof item.date === "string" && validDate(item.date) && typeof item.comment === "string")) throw new Error("Invalid saved expenses");
    expenses = parsed;
  }
} catch {
  storageReadable = false;
  status.textContent = "Не удалось прочитать сохраненные траты. Проверьте доступ к хранилищу браузера; данные не перезаписаны.";
}

try {
  if (snapshotBroken) throw new Error("Invalid snapshot");
  const saved = savedSnapshot ? JSON.stringify(savedSnapshot.budgets) : localStorage.getItem(BUDGET_KEY);
  if (saved !== null) {
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) ||
        // Проверяет месяц и структуру сохранённых лимитов.
        !Object.entries(parsed).every(([month, limits]) =>
          validDate(`${month}-01`) && month.length === 7 &&
          limits && typeof limits === "object" && !Array.isArray(limits) &&
          // Проверяет категорию и сумму каждого сохранённого лимита.
          Object.entries(limits).every(([category, minor]) => categories.includes(category) && Number.isSafeInteger(minor) && minor > 0))) {
      throw new Error("Invalid saved budgets");
    }
    budgets = parsed;
  }
} catch {
  budgetReadable = false;
  budgetStatus.textContent = "Не удалось прочитать лимиты. Данные не перезаписаны; сохранение лимитов недоступно. Траты можно добавлять.";
}

// Создаёт поля лимитов выбранного месяца.
function renderLimits(month, now) {
  // Не пересоздаем поля при обновлении расходов: несохраненный ввод остается на месте.
  if (budgetMonth === month) return;
  budgetMonth = month;
  document.querySelector("#budget-month").textContent = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(now);
  const container = document.querySelector("#budget-limits");
  container.replaceChildren();
  limitIndicators.clear();
  // Создаёт форму лимита каждой категории.
  categories.forEach((category, index) => {
    const name = category === "Жилье" ? "Дом" : category;
    const limitForm = document.createElement("form");
    limitForm.className = "limit-form min-w-0 p-2 bg-surface rounded-lg border border-outline-variant";
    limitForm.noValidate = true;
    const heading = document.createElement("h3");
    heading.className = "flex flex-wrap items-center justify-between gap-2 mt-0 mb-2 text-body font-semibold [&_.category-icon]:w-8 [&_.category-icon]:h-8";
    heading.textContent = name;
    heading.append(createCategoryIcon(category));
    const value = document.createElement("p");
    value.className = "limit-value text-body my-2 [overflow-wrap:anywhere] text-on-surface-variant";
    const indicators = document.createElement("div");
    indicators.setAttribute("aria-live", "polite");
    const spending = document.createElement("p");
    spending.className = "limit-spending text-body my-2 [overflow-wrap:anywhere]";
    const remaining = document.createElement("p");
    indicators.append(spending, remaining);
    const progress = document.createElement("progress");
    progress.className = "block w-full h-2 accent-success border-0 rounded-full overflow-hidden mt-2 appearance-none [&::-webkit-progress-bar]:bg-surface-container-high [&::-webkit-progress-value]:bg-success [&::-moz-progress-bar]:bg-success";
    progress.max = 100;
    const usage = document.createElement("p");
    usage.className = "limit-usage text-on-surface-variant text-caption my-2";
    indicators.append(progress, usage);
    limitIndicators.set(category, { spending, remaining, progress, usage });
    const label = document.createElement("label");
    label.className = "block text-body text-on-surface-variant font-medium mb-2";
    const input = document.createElement("input");
    input.className = "w-full min-w-0 max-w-full min-h-11 font-sans text-body font-normal leading-normal rounded-lg border border-solid border-outline-variant bg-surface-container-high text-on-surface px-4 py-2 placeholder:text-on-surface-variant placeholder:opacity-100 hover:border-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-secondary focus-visible:outline-offset-2 aria-[invalid=true]:border-error! disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:cursor-not-allowed";
    input.id = `limit-${index}`;
    input.type = "text";
    input.inputMode = "decimal";
    input.placeholder = "10 000";
    label.htmlFor = input.id;
    label.textContent = `Лимит: ${name}, ₸`;
    const error = document.createElement("p");
    error.id = `${input.id}-error`;
    error.className = "error text-error mt-2 mb-0 text-body [overflow-wrap:anywhere] empty:hidden";
    error.setAttribute("aria-live", "polite");
    input.setAttribute("aria-describedby", error.id);
    protectMoneyInput(input);
    const actions = document.createElement("div");
    actions.className = "limit-actions flex flex-wrap gap-2";
    const save = document.createElement("button");
    save.type = "submit";
    save.className = "transition-[transform,filter,background-color] duration-150 enabled:active:scale-[0.98] enabled:active:brightness-90 motion-reduce:transition-none motion-reduce:active:scale-100 min-h-11 min-w-11 max-w-full font-sans leading-normal font-semibold rounded-sm border border-solid px-4 py-2 cursor-pointer whitespace-normal [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-secondary focus-visible:outline-offset-2 disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:border-outline-variant disabled:cursor-not-allowed bg-primary text-on-primary border-primary enabled:hover:bg-primary-container enabled:hover:text-on-primary-container enabled:active:bg-primary enabled:active:text-on-primary flex-[1_1_100px] mt-2 text-body";
    save.textContent = "Сохранить";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "transition-[transform,filter,background-color] duration-150 enabled:active:scale-[0.98] enabled:active:brightness-90 motion-reduce:transition-none motion-reduce:active:scale-100 limit-remove min-h-11 min-w-11 max-w-full font-sans leading-normal font-semibold rounded-sm border border-solid px-4 py-2 cursor-pointer whitespace-normal [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-secondary focus-visible:outline-offset-2 disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:border-outline-variant disabled:cursor-not-allowed bg-on-error text-error border-error enabled:hover:bg-primary-container enabled:hover:text-on-primary-container enabled:active:bg-on-error enabled:active:text-error flex-[1_1_100px] mt-2 text-body";
    remove.textContent = "Убрать лимит";
    // Обновляет показ лимита категории.
    function refresh() {
      const minor = budgets[month]?.[category];
      value.textContent = minor === undefined ? "Лимит не задан" : `Лимит: ${formatTotal(BigInt(minor))}`;
      input.value = minor === undefined ? "" : formatMoney(minor).replace(/ ₸$/, "");
      remove.hidden = minor === undefined;
    }
    // Сохраняет или удаляет лимит категории.
    function persist(minor) {
      const currentMonth = selectedMonth || localDate(new Date()).slice(0, 7);
      if (currentMonth !== month) {
        render();
        budgetStatus.textContent = "Начался новый месяц. Задайте лимит заново.";
        return;
      }
      if (!budgetReadable) return;
      const limits = { ...budgets[month] };
      if (minor === null) delete limits[category];
      else limits[category] = minor;
      const next = { ...budgets, [month]: limits };
      try {
        persistState(expenses, next);
      } catch {
        budgetStatus.textContent = "Лимит не сохранен. Проверьте доступ к хранилищу и изменения в другой вкладке, затем повторите.";
        return;
      }
      budgets = next;
      showError(input, "");
      refresh();
      render();
      budgetStatus.textContent = minor === null ? `Лимит «${name}» убран.` : `Лимит «${name}» сохранен.`;
    }
    // Проверяет и сохраняет введённый лимит.
    limitForm.addEventListener("submit", event => {
      event.preventDefault();
      const minor = parseAmount(input.value);
      showError(input, minor === null ? amountError(input.value) : "");
      if (minor === null) { input.focus(); return; }
      persist(minor);
    });
    // Удаляет лимит категории.
    remove.addEventListener("click", () => persist(null));
    input.disabled = save.disabled = remove.disabled = !budgetReadable;
    actions.append(save, remove);
    const settings = document.createElement("details");
    const toggle = document.createElement("summary");
    toggle.className = "min-h-11 min-w-11 py-2 cursor-pointer text-body text-secondary focus-visible:outline-secondary! focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2";
    toggle.textContent = "Настроить лимит";
    settings.append(toggle, label, input, error, actions);
    limitForm.append(heading, value, indicators, settings);
    container.append(limitForm);
    refresh();
  });
}

let storageVersion = readStorageVersion();
dateInput.value = localDate(new Date());
render();

// Показывает ошибку рядом с полем.
function showError(input, message) {
  document.querySelector(`#${input.id}-error`).textContent = message;
  input.setAttribute("aria-invalid", String(Boolean(message)));
}

// Разрешает денежные символы и отклоняет неверный ввод целиком.
function protectMoneyInput(input) {
  const allowedCharacters = /^[0-9 \u00a0\u202f.,-]*$/;
  let previousValue = input.value;
  let previousStart = 0;
  let previousEnd = 0;

  // Запоминает сумму и выделение перед изменением поля.
  function rememberMoneyValue() {
    previousValue = input.value;
    previousStart = input.selectionStart;
    previousEnd = input.selectionEnd;
  }

  // Объясняет отказ без изменения суммы.
  function showMoneyCharacterError() {
    showError(input, "Введите сумму без букв и посторонних символов");
  }

  // Блокирует набор или вставку недопустимых символов до изменения суммы.
  function preventInvalidMoneyInput(event) {
    rememberMoneyValue();
    const insertedText = event.clipboardData?.getData("text")
      ?? event.dataTransfer?.getData("text") ?? event.data;
    if (typeof insertedText === "string" && !allowedCharacters.test(insertedText)) {
      event.preventDefault();
      showMoneyCharacterError();
    }
  }

  // Восстанавливает сумму, если браузер пропустил предварительную проверку.
  function restoreInvalidMoneyInput(event) {
    if (!allowedCharacters.test(input.value)) {
      input.value = previousValue;
      input.setSelectionRange(previousStart, previousEnd);
      showMoneyCharacterError();
      event.stopImmediatePropagation();
    } else {
      rememberMoneyValue();
    }
  }

  input.addEventListener("focus", rememberMoneyValue);
  input.addEventListener("beforeinput", preventInvalidMoneyInput);
  input.addEventListener("paste", preventInvalidMoneyInput);
  input.addEventListener("drop", preventInvalidMoneyInput);
  input.addEventListener("input", restoreInvalidMoneyInput);
}

protectMoneyInput(amountInput);

// Убирает показанную ошибку суммы после исправления новой траты.
function clearCorrectedAmountError() {
  if (editingExpense === null && amountInput.getAttribute("aria-invalid") === "true"
    && newExpenseAmountError(amountInput.value) === "") {
    showError(amountInput, "");
  }
}

// Убирает показанную ошибку комментария после исправления новой траты.
function clearCorrectedCommentError() {
  if (editingExpense === null && commentInput.getAttribute("aria-invalid") === "true"
    && newExpenseCommentError(commentInput.value) === "") {
    showError(commentInput, "");
  }
}

amountInput.addEventListener("input", clearCorrectedAmountError);
commentInput.addEventListener("input", clearCorrectedCommentError);

// Самая ранняя дата, которую можно ввести: раньше — скорее опечатка в годе.
const MIN_DATE = "2000-01-01";

// Возвращает ошибку даты при сохранении траты через форму.
function expenseDateError(value) {
  if (!validDate(value)) return "Укажите корректную дату.";
  if (value > localDate(new Date())) return "Дата не должна быть в будущем";
  if (value < MIN_DATE) return "Проверьте год: дата не раньше 2000 года";
  return "";
}

// Убирает ошибку даты после исправления при добавлении и изменении.
function clearCorrectedDateError() {
  if (dateInput.getAttribute("aria-invalid") === "true" && expenseDateError(dateInput.value) === "") {
    showError(dateInput, "");
  }
}

dateInput.addEventListener("input", clearCorrectedDateError);
dateInput.addEventListener("change", clearCorrectedDateError);

// Проверяет и сохраняет расход из формы.
form.addEventListener("submit", event => {
  event.preventDefault();
  const amountMessage = editingExpense === null
    ? newExpenseAmountError(amountInput.value)
    : amountError(amountInput.value);
  const minor = amountMessage === "" ? parseAmount(amountInput.value) : null;
  const commentMessage = editingExpense === null ? newExpenseCommentError(commentInput.value) : "";
  const dateMessage = expenseDateError(dateInput.value);
  const dateIsValid = dateMessage === "";
  showError(amountInput, amountMessage);
  showError(dateInput, dateMessage);
  showError(commentInput, commentMessage);
  if (minor === null || !dateIsValid || commentMessage !== "") {
    if (minor === null) {
      amountInput.focus();
    } else if (!dateIsValid) {
      dateInput.focus();
    } else {
      commentInput.focus();
    }
    return;
  }
  if (!categories.includes(categoryInput.value)) return;
  if (!storageReadable) {
    status.textContent = "Сохранение недоступно: сначала восстановите доступ к сохраненным данным браузера.";
    return;
  }
  const updated = { minor, category: categoryInput.value, date: dateInput.value, comment: commentInput.value.trim() };
  const wasEditing = editingExpense !== null;
  // Заменяет редактируемый расход обновлённой записью.
  const next = wasEditing ? expenses.map(item => item === editingExpense ? updated : item) : [updated, ...expenses];
  if (!saveExpenses(next)) return;
  clearUndo();
  cancelEdit();
  render();
  status.textContent = (wasEditing ? "Трата изменена." : "Трата добавлена.") + (updated.date.slice(0, 7) !== (selectedMonth || localDate(new Date()).slice(0, 7)) ? " Она относится к другому месяцу." : "");
  amountInput.focus();
});

// Синхронизирует данные при возвращении в окно.
window.addEventListener("focus", () => { syncStorage(); render(); });
// Обновляет данные при возвращении на вкладку.
document.addEventListener("visibilitychange", () => { if (!document.hidden) { syncStorage(); render(); } });
setInterval(render, 60000);

// Сохраняет обновлённый список расходов.
function saveExpenses(next) {
  if (!storageReadable) return false;
  try { persistState(next, budgets); }
  catch { status.textContent = "Трата не сохранена. Проверьте сообщения о хранилище и изменения в другой вкладке, затем повторите."; return false; }
  expenses = next;
  return true;
}
// Отменяет редактирование и очищает форму.
function cancelEdit() {
  editingExpense = null;
  amountInput.value = commentInput.value = "";
  updateCommentCounter();
  showError(amountInput, ""); showError(dateInput, ""); showError(commentInput, "");
  document.querySelector("#form-title").textContent = "Добавить трату";
  document.querySelector("#save-expense").textContent = "Добавить";
  document.querySelector("#cancel-edit").hidden = true;
}
// Заполняет форму для изменения расхода.
function startEdit(expense) {
  editingExpense = expense;
  amountInput.value = formatMoney(expense.minor).replace(/ ₸$/, "");
  categoryInput.value = expense.category;
  dateInput.value = expense.date;
  commentInput.value = expense.comment;
  updateCommentCounter();
  showError(amountInput, ""); showError(dateInput, ""); showError(commentInput, "");
  document.querySelector("#form-title").textContent = "Изменить трату";
  document.querySelector("#save-expense").textContent = "Сохранить изменения";
  document.querySelector("#cancel-edit").hidden = false;
  status.textContent = "";
  openExpenseForm();
  amountInput.focus();
}
// Подготавливает повтор расхода с сегодняшней датой.
function repeatExpense(expense) {
  if (!storageReadable) return;
  selectedMonth = null;
  cancelEdit();
  document.querySelector("#search-expenses").value = "";
  document.querySelector("#filter-category").value = "";
  amountInput.value = formatMoney(expense.minor).replace(/ ₸$/, "");
  categoryInput.value = expense.category;
  dateInput.value = localDate(new Date());
  commentInput.value = expense.comment;
  updateCommentCounter();
  render();
  status.textContent = "Форма заполнена для новой траты. Проверьте данные и нажмите „Добавить“";
  openExpenseForm();
  amountInput.focus();
}
// Скрывает возможность отмены удаления.
function clearUndo() {
  deletedExpense = null;
  document.querySelector("#undo-panel").hidden = true;
}
// Удаляет расход с возможностью восстановления.
function deleteExpense(expense) {
  const index = expenses.indexOf(expense);
  // Исключает удаляемый расход из списка перед сохранением.
  if (index < 0 || !saveExpenses(expenses.filter(item => item !== expense))) return;
  deletedExpense = { expense, index };
  if (editingExpense === expense) cancelEdit();
  document.querySelector("#undo-panel").hidden = false;
  render();
  document.querySelector("#undo-delete").focus();
}
// Отменяет редактирование и возвращает фокус в поле суммы.
document.querySelector("#cancel-edit").addEventListener("click", () => { cancelEdit(); amountInput.focus(); });
// Восстанавливает последний удалённый расход.
document.querySelector("#undo-delete").addEventListener("click", () => {
  if (!deletedExpense) return;
  const next = [...expenses];
  next.splice(deletedExpense.index, 0, deletedExpense.expense);
  if (!saveExpenses(next)) return;
  clearUndo(); render(); status.textContent = "Трата восстановлена.";
  amountInput.focus();
});

// Переключает страницу на указанный месяц.
function changeMonth(month) {
  if (!validDate(month + "-01") || month.length !== 7) {
    document.querySelector("#selected-month").value = selectedMonth || localDate(new Date()).slice(0, 7);
    status.textContent = "Выберите корректный месяц.";
    return;
  }
  selectedMonth = month === localDate(new Date()).slice(0, 7) ? null : month;
  cancelEdit();
  dateInput.value = selectedMonth ? month + "-01" : localDate(new Date());
  render();
  status.textContent = "Показан выбранный месяц.";
}
// Переключает месяц вперёд или назад.
function shiftMonth(direction) {
  const month = selectedMonth || localDate(new Date()).slice(0, 7);
  const [year, number] = month.split("-").map(Number);
  const index = (year - 1) * 12 + number - 1 + direction;
  if (index < 0 || index >= 9999 * 12) return;
  const target = String(Math.floor(index / 12) + 1).padStart(4, "0") + "-" + String(index % 12 + 1).padStart(2, "0");
  changeMonth(target);
}
// Переходит к предыдущему месяцу.
document.querySelector("#previous-month").addEventListener("click", () => shiftMonth(-1));
// Переходит к следующему месяцу.
document.querySelector("#next-month").addEventListener("click", () => shiftMonth(1));
// Переходит к выбранному месяцу.
document.querySelector("#selected-month").addEventListener("change", event => changeMonth(event.target.value));
// Возвращает текущий месяц.
document.querySelector("#current-month").addEventListener("click", () => changeMonth(localDate(new Date()).slice(0, 7)));

// Проверяет список расходов.
function validExpenses(items) {
  // Проверяет правильность каждой записи расхода.
  return Array.isArray(items) && items.every(item => item && Number.isSafeInteger(item.minor) && item.minor > 0 && categories.includes(item.category) && typeof item.date === "string" && validDate(item.date) && typeof item.comment === "string");
}
// Проверяет месяцы и суммы бюджетов.
function validBudgets(items) {
  // Проверяет месяцы бюджетов, категории и положительные суммы лимитов.
  return items && typeof items === "object" && !Array.isArray(items) && Object.entries(items).every(([month, limits]) => month.length === 7 && validDate(month + "-01") && limits && typeof limits === "object" && !Array.isArray(limits) && Object.entries(limits).every(([category, minor]) => categories.includes(category) && Number.isSafeInteger(minor) && minor > 0));
}
// Проверяет версию и содержимое резервной копии.
function validBackup(data) { return data && data.version === 1 && validExpenses(data.expenses) && validBudgets(data.budgets); }
// Собирает расходы и бюджеты для резервной копии.
function makeBackup(items = expenses, limits = budgets) { return { version: 1, expenses: items, budgets: limits }; }
// Сохраняет расходы и бюджеты в хранилище браузера.
function persistState(items, limits, replaceAll = false) {
  if (!replaceAll && readStorageVersion() !== storageVersion) { syncStorage(); throw new Error("Storage changed"); }
  // Если старое хранилище частично повреждено, не затираем его новым снимком.
  if (!replaceAll && !budgetReadable && limits === budgets) { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); storageVersion = readStorageVersion(); return; }
  if (!replaceAll && !storageReadable && items === expenses) { localStorage.setItem(BUDGET_KEY, JSON.stringify(limits)); storageVersion = readStorageVersion(); return; }
  // Ревизия сохраняется атомарно с данными; в скачиваемый JSON она не входит.
  const revision = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
  localStorage.setItem(DATA_KEY, JSON.stringify({ ...makeBackup(items, limits), revision }));
  dataRevision = revision;
  storageVersion = readStorageVersion();
}

// Читает отметку о подготовке резервной копии.
function readBackupMeta() {
  const raw = localStorage.getItem(BACKUP_META_KEY);
  if (raw === null) return null;
  const meta = JSON.parse(raw);
  if (!meta || typeof meta.preparedAt !== "string" || !Number.isFinite(Date.parse(meta.preparedAt)) ||
      !(meta.revision === null || typeof meta.revision === "string")) throw new Error("Invalid backup metadata");
  return meta;
}

// Обновляет напоминание о резервной копии.
function renderBackupReminder() {
  const last = document.querySelector("#backup-last");
  const reminder = document.querySelector("#backup-reminder");
  let meta;
  try { meta = readBackupMeta(); }
  catch {
    last.textContent = "Дата последней копии неизвестна";
    reminder.hidden = false;
    reminder.textContent = "Не удалось прочитать отметку копии. Состояние копии неизвестно; скачайте новую.";
    return;
  }
  last.textContent = meta ? "Последняя подготовка: " + new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "short", timeStyle: "short"
  }).format(new Date(meta.preparedAt)) : "Копия ещё не создавалась";
  // Проверяет наличие хотя бы одного заданного лимита.
  const hasData = expenses.length > 0 || Object.values(budgets).some(limits => Object.keys(limits).length > 0);
  const unavailable = !storageReadable || !budgetReadable;
  reminder.textContent = backupMetaError || (unavailable
    ? "Не удалось прочитать все данные. Состояние копии неизвестно; восстановите данные перед подготовкой копии."
    : !meta ? "Скачайте копию, чтобы сохранить историю вне браузера"
    : "Есть изменения после последней копии");
  reminder.hidden = !backupMetaError && !unavailable && (!hasData || (meta !== null && meta.revision === dataRevision));
}
let pendingImport = null;
let importRequest = 0;
// Отменяет загрузку резервной копии.
function cancelImport() {
  importRequest++;
  pendingImport = null;
  document.querySelector("#import-file").value = "";
  document.querySelector("#import-preview").hidden = true;
}
// Показывает сведения о копии перед восстановлением.
function previewBackup(data) {
  if (!validBackup(data)) throw new Error("Invalid backup");
  // Копирует расходы и месячные лимиты для предварительного просмотра.
  pendingImport = { version: 1, expenses: data.expenses.map(({minor, category, date, comment}) => ({minor, category, date, comment})), budgets: Object.fromEntries(Object.entries(data.budgets).map(([month, limits]) => [month, {...limits}])) };
  document.querySelector("#import-description").textContent = "В копии: трат — " + pendingImport.expenses.length + ", месяцев бюджета — " + Object.keys(pendingImport.budgets).length + ".";
  document.querySelector("#import-preview").hidden = false;
}
// Подготавливает и скачивает резервную копию.
document.querySelector("#export-data").addEventListener("click", () => {
  syncStorage();
  const message = document.querySelector("#backup-status");
  if (!storageReadable || !budgetReadable) { message.textContent = "Не удалось прочитать все данные. Неполная копия не создана."; return; }
  const url = URL.createObjectURL(new Blob([JSON.stringify(makeBackup(), null, 2)], {type: "application/json"}));
  const link = document.createElement("a");
  link.href = url; link.download = "rashody-" + localDate(new Date()) + ".json";
  document.body.append(link); link.click(); link.remove();
  // Освобождает временный адрес скачанной копии.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  message.textContent = "Копия подготовлена. Проверьте папку загрузок.";
  try {
    localStorage.setItem(BACKUP_META_KEY, JSON.stringify({ preparedAt: new Date().toISOString(), revision: dataRevision }));
    backupMetaError = "";
  } catch {
    backupMetaError = "Не удалось сохранить отметку копии. Состояние копии неизвестно; проверьте папку загрузок.";
  }
  renderBackupReminder();
});
// Читает и проверяет выбранный файл резервной копии.
document.querySelector("#import-file").addEventListener("change", async event => {
  const file = event.target.files[0];
  cancelImport();
  const request = importRequest;
  const message = document.querySelector("#backup-status");
  message.textContent = "";
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) { message.textContent = "Выберите копию размером до 10 МБ."; return; }
  try {
    const data = JSON.parse(await file.text());
    if (request !== importRequest) return;
    previewBackup(data);
  } catch { if (request === importRequest) message.textContent = "Не удалось прочитать копию. Нужен JSON этой страницы с корректными суммами, датами и бюджетами."; }
});
document.querySelector("#cancel-import").addEventListener("click", cancelImport);
// Восстанавливает расходы и бюджеты из подтверждённой копии.
document.querySelector("#confirm-import").addEventListener("click", () => {
  if (!pendingImport) return;
  try { persistState(pendingImport.expenses, pendingImport.budgets, true); }
  catch { document.querySelector("#backup-status").textContent = "Не удалось восстановить копию. Текущие данные не изменены."; return; }
  expenses = pendingImport.expenses; budgets = pendingImport.budgets;
  storageReadable = budgetReadable = true;
  cancelEdit(); clearUndo(); cancelImport(); budgetMonth = "";
  status.textContent = budgetStatus.textContent = "";
  render();
  document.querySelector("#backup-status").textContent = "Расходы и бюджеты восстановлены.";
});

for (const id of ["#search-expenses", "#filter-category"]) { document.querySelector(id).addEventListener("input", render); }
// Сбрасывает поиск и фильтр категории.
document.querySelector("#reset-filters").addEventListener("click", () => { document.querySelector("#search-expenses").value = document.querySelector("#filter-category").value = ""; render(); });

// Возвращает предыдущий месяц.
function previousMonth(month) {
  const [year, number] = month.split("-").map(Number);
  return number === 1 ? String(year - 1).padStart(4, "0") + "-12" : String(year).padStart(4, "0") + "-" + String(number - 1).padStart(2, "0");
}
// Копирует текст отчёта в буфер обмена.
document.querySelector("#copy-report").addEventListener("click", async () => {
  const copyStatus = document.querySelector("#report-copy-status");
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(document.querySelector("#report-text").value);
    copyStatus.textContent = "Отчёт скопирован.";
  } catch {
    copyStatus.textContent = "Не удалось скопировать. Выделите текст отчёта и скопируйте вручную.";
  }
});
// Переносит отсутствующие лимиты из предыдущего месяца.
document.querySelector("#copy-budget").addEventListener("click", () => {
  if (!budgetReadable) { budgetStatus.textContent = "Сначала восстановите доступ к данным бюджета."; return; }
  const month = selectedMonth || localDate(new Date()).slice(0, 7);
  const source = budgets[previousMonth(month)] || {};
  const limits = { ...budgets[month] };
  let count = 0;
  for (const category of categories) {
    if (limits[category] === undefined && source[category] !== undefined) { limits[category] = source[category]; count++; }
  }
  if (!count) { budgetStatus.textContent = "Нет лимитов для переноса. Заданные лимиты не меняются."; return; }
  const next = { ...budgets, [month]: limits };
  try { persistState(expenses, next); }
  catch { budgetStatus.textContent = "Не удалось сохранить перенос. Лимиты не изменены."; return; }
  budgets = next; budgetMonth = ""; render();
  budgetStatus.textContent = "Лимитов перенесено: " + count + ". Уже заданные суммы сохранены.";
});

// Читает состояние хранилища для сравнения.
function readStorageVersion() {
  try { return JSON.stringify([localStorage.getItem(DATA_KEY), localStorage.getItem(STORAGE_KEY), localStorage.getItem(BUDGET_KEY)]); }
  catch { return null; }
}
// Синхронизирует страницу с хранилищем браузера.
function syncStorage() {
  const version = readStorageVersion();
  if (version === storageVersion) { renderBackupReminder(); return; }
  try {
    if (version === null) throw new Error("Storage unavailable");
    const [snapshot, oldExpenses, oldBudgets] = JSON.parse(version);
    const data = snapshot !== null ? JSON.parse(snapshot) : {version: 1, expenses: JSON.parse(oldExpenses || "[]"), budgets: JSON.parse(oldBudgets || "{}")};
    if (!validBackup(data)) throw new Error("Invalid storage");
    expenses = data.expenses; budgets = data.budgets;
    dataRevision = typeof data.revision === "string" ? data.revision : null;
    storageReadable = budgetReadable = true;
    cancelEdit(); clearUndo(); cancelImport(); budgetMonth = "";
    storageVersion = version;
    render();
    budgetStatus.textContent = "";
    status.textContent = "Данные обновлены из другой вкладки. Незавершенное изменение отменено; проверьте записи перед повторным сохранением.";
  } catch {
    storageReadable = budgetReadable = false;
    budgetMonth = ""; render();
    status.textContent = "Хранилище изменилось, но прочитать его не удалось. Сохранение отключено; восстановите корректную копию.";
  }
}
// Синхронизирует данные при изменении хранилища в другой вкладке.
window.addEventListener("storage", event => {
  if (event.key === null || [DATA_KEY, STORAGE_KEY, BUDGET_KEY, BACKUP_META_KEY].includes(event.key)) {
    if (event.key === BACKUP_META_KEY || event.key === null) backupMetaError = "";
    syncStorage();
  }
});

// Обновляет сводку расходов и бюджета за месяц.
function renderDashboard(month, total, budgetTotal, limitCount) {
  // Отбирает расходы выбранного месяца для сводки.
  const monthExpenses = expenses.filter(expense => expense.date.slice(0, 7) === month);
  const balance = budgetTotal - total;
  document.querySelector("#dashboard-budget").textContent = !budgetReadable ? "Недоступен" : limitCount ? formatTotal(budgetTotal) : "—";
  document.querySelector("#dashboard-limits").textContent = budgetReadable ? "Лимитов задано: " + limitCount + " из 4" : "Проверьте хранилище";
  document.querySelector("#dashboard-balance-title").textContent = limitCount && balance < 0n ? "Перерасход бюджета" : "Остаток бюджета";
  const balanceValue = document.querySelector("#dashboard-balance");
  balanceValue.textContent = budgetReadable && limitCount ? formatTotal(balance < 0n ? -balance : balance) : "—";
  balanceValue.className = "kpi-value min-w-0 text-kpi leading-tight tracking-[-0.6px] font-bold my-4 [overflow-wrap:anywhere] tabular-nums" + (budgetReadable && limitCount && balance < 0n ? " is-overrun text-error" : "");
  document.querySelector("#dashboard-balance-note").textContent = !budgetReadable ? "Проверьте хранилище" : !limitCount ? "Задайте лимиты категорий" : limitCount < 4 ? "Бюджет задан частично" : "По всем категориям";
  document.querySelector("#dashboard-count").textContent = String(monthExpenses.length);
  document.querySelector("#expenses-month-count").textContent = String(monthExpenses.length);
  document.querySelector("#dashboard-average").textContent = "Средняя трата " + (monthExpenses.length ? formatTotal((total + BigInt(Math.floor(monthExpenses.length / 2))) / BigInt(monthExpenses.length)) : "—");
  const days = new Date(month + "-01T12:00:00");
  days.setMonth(days.getMonth() + 1, 0);
  // Создаёт нулевую сумму для каждого дня месяца.
  const daily = Array.from({length: days.getDate()}, () => 0n);
  for (const expense of monthExpenses) daily[Number(expense.date.slice(8)) - 1] += BigInt(expense.minor);
  renderDailyChart(daily, monthExpenses.length);
}
// Рисует график расходов по дням месяца.
function renderDailyChart(daily, count) {
  const container = document.querySelector("#daily-chart");
  const description = document.querySelector("#daily-description");
  container.replaceChildren();
  if (!count) {
    const empty = document.createElement("div");
    empty.className = "chart-empty min-h-32 grid place-items-center bg-surface-container-high text-on-surface-variant text-body text-center p-4 rounded-lg";
    empty.textContent = "За этот месяц пока нет расходов";
    container.append(empty);
    description.textContent = "Добавьте трату, чтобы увидеть динамику.";
    return;
  }
  // Находит наибольшую дневную сумму расходов.
  const max = daily.reduce((a, b) => a > b ? a : b, 0n);
  // Находит день с наибольшей суммой расходов.
  const peakDay = daily.findIndex(amount => amount === max) + 1;
  // Отбирает дни с расходами.
  const activeDays = daily.filter(amount => amount > 0n).length;
  description.textContent = "Максимум за день: " + formatTotal(max) + " · " + peakDay + " число. Дней с тратами: " + activeDays + ".";
  const ns = "http://www.w3.org/2000/svg";
  // Создаёт элемент графика с атрибутами и текстом.
  const element = (name, attrs, text) => {
    const node = document.createElementNS(ns, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const compact = window.matchMedia?.("(max-width: 520px)").matches;
  const chartWidth = container.clientWidth || (compact ? 340 : 640);
  const svg = element("svg", {class: "w-full h-auto block overflow-visible", viewBox: "0 0 " + chartWidth + " 224", role: "img", "aria-labelledby": "daily-svg-title daily-svg-description"});
  svg.append(element("title", {id: "daily-svg-title"}, "Расходы по дням месяца"));
  // Составляет текстовое описание расходов за каждый день.
  svg.append(element("desc", {id: "daily-svg-description"}, daily.map((amount, index) => (index + 1) + ": " + formatTotal(amount)).join("; ")));
  const left = compact ? 80 : 88, right = chartWidth - 18, top = 16, bottom = 192;
  for (let step = 0; step <= 4; step++) {
    const y = top + (bottom - top) * step / 4;
    const value = max * BigInt(4 - step) / 4n;
    const whole = value / 100n;
    const label = whole >= 1000000000000n ? money.format(Number(whole / 1000000000n) / 1000) + " трлн" : whole >= 1000000000n ? money.format(Number(whole / 1000000n) / 1000) + " млрд" : whole >= 1000000n ? money.format(Number(whole / 1000n) / 1000) + " млн" : whole >= 1000n ? money.format(Number(whole) / 1000) + " тыс." : money.format(Number(value) / 100);
    svg.append(element("line", {x1:left,x2:right,y1:y,y2:y,stroke:"var(--color-outline-variant)","stroke-width":1,"stroke-dasharray":"3 4"}));
    svg.append(element("text", {x:left-10,y:y+4,fill:"var(--color-on-surface-variant)","font-size":"var(--text-caption)","text-anchor":"end"}, label));
  }
  // Преобразует дневные суммы в координаты графика.
  const points = daily.map((value, index) => [left + index * (right - left) / (daily.length - 1), bottom - Number(value * 10000n / max) / 10000 * (bottom - top)]);
  // Собирает путь линии графика из координат точек.
  const line = points.map(([x,y], index) => (index ? "L" : "M") + x.toFixed(2) + "," + y.toFixed(2)).join(" ");
  svg.append(element("path", {d:line + " L" + right + "," + bottom + " L" + left + "," + bottom + " Z",fill:"var(--color-chart-line)","fill-opacity":.12}));
  svg.append(element("path", {d:line,fill:"none",stroke:"var(--color-chart-line)","stroke-width":3,"stroke-linejoin":"round","stroke-linecap":"round"}));
  for (const day of [1,5,10,15,20,25,daily.length]) {
    const x = left + (day - 1) * (right - left) / (daily.length - 1);
    svg.append(element("text", {x,y:214,fill:"var(--color-on-surface-variant)","font-size":"var(--text-caption)","text-anchor":"middle"}, String(day)));
  }
  const peak = points[peakDay - 1];
  svg.append(element("circle", {cx:peak[0],cy:peak[1],r:4,fill:"var(--color-chart-line)",stroke:"var(--color-surface-container)","stroke-width":2}));
  container.append(svg);
}

window.matchMedia?.("(max-width: 520px)").addEventListener("change", render);

// SVG использует ширину карточки, чтобы подписи не уменьшались вместе с viewBox.
if (typeof ResizeObserver !== "undefined") {
  let chartWidth = document.querySelector("#daily-chart").clientWidth;
  // Перерисовывает график при изменении ширины карточки.
  new ResizeObserver(entries => {
    const width = entries[0].target.clientWidth;
    if (width === chartWidth) return;
    chartWidth = width;
    render();
  }).observe(document.querySelector("#daily-chart"));
}

const feedbackContactInput = document.querySelector("#feedback-contact");
const feedbackNameInput = document.querySelector("#feedback-name");
const feedbackNameError = document.querySelector("#feedback-name-error");
const feedbackContactError = document.querySelector("#feedback-contact-error");
const feedbackPhoneInput = document.querySelector("#feedback-phone");
const feedbackPhoneError = document.querySelector("#feedback-phone-error");
const feedbackMessageInput = document.querySelector("#feedback-message");
const feedbackMessageError = document.querySelector("#feedback-message-error");
const feedbackStatus = document.querySelector("#feedback-status");

// Проверяет буквы и разделители имени, не изменяя введённый текст.
function validateFeedbackName() {
  const name = feedbackNameInput.value.trim();
  if (name.length > 100) {
    feedbackNameError.textContent = "Имя не должно быть длиннее 100 символов";
    feedbackNameInput.setAttribute("aria-invalid", "true");
    return false;
  } else if (name !== "" && !/^\p{L}[\p{L}\p{M}]*(?:[ '\u2019-]+\p{L}[\p{L}\p{M}]*)*$/u.test(name)) {
    feedbackNameError.textContent = "Введите имя буквами: допустимы пробел, дефис и апостроф";
    feedbackNameInput.setAttribute("aria-invalid", "true");
    return false;
  } else {
    feedbackNameError.textContent = "";
    feedbackNameInput.setAttribute("aria-invalid", "false");
    return true;
  }
}

// Проверяет имя при наборе и вставке и убирает устаревшее пояснение.
function handleFeedbackNameInput() {
  feedbackStatus.textContent = "";
  validateFeedbackName();
}

feedbackNameInput.addEventListener("input", handleFeedbackNameInput);

// Проверяет латинский адрес почты и показывает ошибку под полем.
function validateFeedbackEmail() {
  const email = feedbackContactInput.value.trim();
  const emailPattern = /^[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+)*@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*$/;
  if (email.length > 254) {
    feedbackContactError.textContent = "E-mail не должен быть длиннее 254 символов";
    feedbackContactInput.setAttribute("aria-invalid", "true");
    return false;
  } else if (email !== "" && !emailPattern.test(email)) {
    feedbackContactError.textContent = "Введите e-mail латиницей с @, например user@example.com";
    feedbackContactInput.setAttribute("aria-invalid", "true");
    return false;
  } else {
    feedbackContactError.textContent = "";
    feedbackContactInput.setAttribute("aria-invalid", "false");
    return true;
  }
}

// Проверяет почту при наборе и вставке без изменения введённого адреса.
function handleFeedbackEmailInput() {
  feedbackStatus.textContent = "";
  validateFeedbackEmail();
}

feedbackContactInput.addEventListener("input", handleFeedbackEmailInput);

// Проверяет символы номера и показывает ошибку под полем.
function validateFeedbackPhone() {
  const phone = feedbackPhoneInput.value.trim();
  if (phone.length > 32) {
    feedbackPhoneError.textContent = "Номер не должен быть длиннее 32 символов";
    feedbackPhoneInput.setAttribute("aria-invalid", "true");
    return false;
  } else if (phone !== "" && (!/^\+?[0-9 ()-]+$/.test(phone) || !/[0-9]/.test(phone))) {
    feedbackPhoneError.textContent = "Введите номер цифрами: допустимы + в начале, пробелы, скобки и дефис";
    feedbackPhoneInput.setAttribute("aria-invalid", "true");
    return false;
  } else {
    feedbackPhoneError.textContent = "";
    feedbackPhoneInput.setAttribute("aria-invalid", "false");
    return true;
  }
}

// Проверяет номер при наборе и вставке без удаления введённых символов.
function handleFeedbackPhoneInput() {
  feedbackStatus.textContent = "";
  validateFeedbackPhone();
}

feedbackPhoneInput.addEventListener("input", handleFeedbackPhoneInput);

// Проверяет обязательное сообщение и его длину без обрезания текста.
function validateFeedbackMessage() {
  const message = feedbackMessageInput.value.trim();
  if (message === "") {
    feedbackMessageError.textContent = "Введите сообщение";
    feedbackMessageInput.setAttribute("aria-invalid", "true");
    return false;
  } else if (message.length > 2000) {
    feedbackMessageError.textContent = "Сообщение не должно быть длиннее 2 000 символов";
    feedbackMessageInput.setAttribute("aria-invalid", "true");
    return false;
  } else {
    feedbackMessageError.textContent = "";
    feedbackMessageInput.setAttribute("aria-invalid", "false");
    return true;
  }
}

// Проверяет сообщение при вводе и убирает устаревшее пояснение.
function handleFeedbackMessageInput() {
  feedbackStatus.textContent = "";
  validateFeedbackMessage();
}

feedbackMessageInput.addEventListener("input", handleFeedbackMessageInput);

// Проверяет контакты и объясняет отсутствие отправки без очистки формы.
document.querySelector("#feedback-form").addEventListener("submit", event => {
  event.preventDefault();
  const nameIsValid = validateFeedbackName();
  const emailIsValid = validateFeedbackEmail();
  const phoneIsValid = validateFeedbackPhone();
  const messageIsValid = validateFeedbackMessage();
  if (!nameIsValid || !emailIsValid || !phoneIsValid || !messageIsValid) {
    feedbackStatus.textContent = "";
    if (!nameIsValid) {
      feedbackNameInput.focus();
    } else if (!emailIsValid) {
      feedbackContactInput.focus();
    } else if (!phoneIsValid) {
      feedbackPhoneInput.focus();
    } else {
      feedbackMessageInput.focus();
    }
  } else {
    feedbackStatus.textContent = "Сообщение не отправлено и не сохранено. Отправка не настроена; текст оставлен в форме. После обновления страницы он может исчезнуть.";
  }
});
