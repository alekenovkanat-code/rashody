// Значения категорий хранятся в данных, подписи показываются на экране
export const CATEGORIES = ['Еда', 'Транспорт', 'Жилье', 'Другое']

export const VIEW_TITLES = {
  overview: 'Обзор',
  expenses: 'Траты',
  budget: 'Бюджет',
  report: 'Отчёт',
  more: 'Ещё',
}

// Возвращает подпись категории для экрана
export function categoryName(category) {
  return category === 'Жилье' ? 'Дом' : category
}
