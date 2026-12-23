import { categoryName } from './constants.js'
import { extractDate } from './dateWords.js'
import { MIN_DATE, OLD_DATE_ERROR, formatDate } from './dates.js'
import { formatNumber, newExpenseAmountError, newExpenseCommentError, parseAmount } from './money.js'

const NUMBER = '-?(?:\\d{1,3}(?: \\d{3})+|\\d+)(?:[.,]\\d+)?'
const CURRENCY = '(?: ?(?:₸|тг|тенге))?'
const AMOUNT_AT_END = new RegExp(`(?:^| )(${NUMBER})${CURRENCY}$`, 'i')
const AMOUNT_AT_START = new RegExp(`^(${NUMBER})${CURRENCY}(?= )`, 'i')
// Отдельное число где угодно в строке: не часть слова вроде 5w40, может стоять перед знаком препинания
const AMOUNT_ANYWHERE = new RegExp(`(?<=^|[\\s(:])(${NUMBER})${CURRENCY}(?=$|[\\s!?.,;:)])`, 'gi')
// Числа меньше 100 рядом с суммой считаются количеством или моделью: «2 кофе 1200», «iphone 15 400000»
const SMALL_NUMBER = 100
// Слово-метка: # и хотя бы одна буква или цифра
const TAG_WORD = /^#[\p{L}\p{N}_-]*[\p{L}\p{N}][\p{L}\p{N}_-]*$/u

// Частые слова по категориям; «Жилье» — внутреннее значение категории «Дом».
// Слово сравнивается по началу: «двигател» подходит к «двигателя». Короткие слова и слова с = — только целиком.
// Запись из нескольких слов («масл двигател») подходит, если в тексте есть все её слова, и важнее записи из одного слова.
const WORDS = {
  Транспорт: [
    'такси', 'индрайв', 'indrive', 'автобус', 'троллейбус', 'трамва', 'маршрутк', '=метро', 'проезд', 'онай', 'onay',
    'бензин', 'бензоколонк', 'дизел', 'солярк', 'пропан', 'газ машин', 'заправк', '=азс', 'парковк', 'стоянк',
    'масл двигател', 'масл мотор', 'моторн масл', 'двигател', 'антифриз', 'тосол', 'аккумулятор', 'колодк',
    'автомойк', '=мойка', 'мойк машин', 'шиномонтаж', 'покрышк', '=шины', 'зимн резин', 'летн резин', 'запчаст',
    'ремонт машин', 'ремонт авто', 'автосервис', 'автомагазин', 'эвакуатор', 'штраф', 'техосмотр', '=осаго',
    '=каско', 'автокредит', 'платн дорог', 'поезд', 'авиабилет', 'самолет', 'самолёт', 'электричк', 'каршеринг',
    'аренд машин', 'аренд авто',
  ],
  Жилье: [
    'аренд', 'квартплат', 'коммунал', '=жкх', '=кск', '=свет', 'электричеств', 'электроэнерг', '=газ', '=вода',
    'водоснабжен', 'канализац', 'отоплен', 'мусор', 'домофон', '=лифт', 'интернет', 'ремонт квартир', 'ремонт',
    'сантехник', 'электрик', '=обои', 'краск', 'ламинат', 'плитк', 'стройматериал', 'цемент', 'инструмент',
    'лампочк', 'мебел', 'диван', 'кроват', 'матрас', 'шкаф', '=стол', 'стул', 'штор', 'постельн', 'подушк',
    'одеял', 'посуд', 'чайник', 'утюг', 'пылесос', 'холодильник', 'стиральн', 'микроволнов', 'бытов техник',
    'бытов хими', 'моющ', 'салфетк', 'туалетн бумаг', 'хозтовар', 'уборк', 'ипотек',
  ],
  Еда: [
    'продукт', 'супермаркет', 'магнум', 'magnum', 'смолл', 'галмарт', 'galmart', 'арзан', 'рынок', 'базар',
    'кофе', 'кофейн', 'старбакс', '=чай', 'завтрак', 'обед', 'ужин', 'ланч', 'перекус', 'кафе', 'ресторан', 'столов',
    'фастфуд', 'бургер', 'макдональдс', '=kfc', 'пицц', 'шаурм', 'донер', '=суши', '=роллы', 'доставк ед',
    'яндекс =еда', 'глово', 'glovo', 'wolt', 'плов', '=манты', 'лагман', 'бешбармак', 'баурсак', 'самса', 'пельмен',
    'фрукт', 'овощ', 'картош', 'картофел', 'помидор', 'огурц', '=лук', 'морков', 'капуст', 'яблок', 'банан',
    'апельсин', 'мандарин', 'виноград', 'арбуз', '=дыня', 'ягод', 'орех', 'сухофрукт',
    'мясо', 'говядин', 'баранин', 'конин', 'курин', 'куриц', 'фарш', 'колбас', 'сосиск', '=рыба', 'рыбу',
    'молок', 'кефир', 'йогурт', 'творог', 'сметан', 'сливк', '=сыр', 'кумыс', 'шубат', '=яйца', '=яйцо', '=яиц', 'масл', 'сливочн',
    'хлеб', 'батон', 'лепешк', 'лепёшк', 'булк', '=рис', 'гречк', 'макарон', '=крупа', '=крупы', 'сахар', '=соль',
    'кетчуп', 'майонез', 'мороженое', '=пломбир', 'шоколад', 'плитк шоколад', 'конфет', 'сладост', 'печень', 'торт', 'пирож',
    'пекарн', 'кулинар', 'чипс', 'снек', '=сок', 'питьев =вода', 'питьев', 'газировк', 'лимонад', '=кола', 'энергетик',
    '=пиво', '=вино', 'алкогол',
  ],
  Здоровье: [
    'аптек', 'лекарств', 'таблетк', 'витамин', 'бинт', 'пластыр', 'градусник', 'укол', 'капельниц', 'прививк',
    'вакцин', 'врач', 'доктор', 'терапевт', 'педиатр', 'гинеколог', 'окулист', 'офтальмолог', 'невролог',
    'кардиолог', '=лор', 'анализ', '=узи', '=мрт', 'рентген', 'медосмотр', 'стоматолог', '=зуб', '=зубы', '=зубов',
    '=зуба', 'зубн', 'пломб', 'брекет', 'имплант', 'клиник', 'больниц', 'поликлиник', 'медицин', 'лечен',
    'санатор', 'психолог', 'массаж', 'линз', '=очки', 'оптик', 'фитнес', 'спортзал', 'бассейн', 'тренажер',
    'тренировк', '=йога',
  ],
  Связь: [
    'мобильн связ', '=связь', 'мобильн', 'сотов', 'баланс телефон', 'пополн телефон', 'тариф', 'мобильн интернет',
    'симкарт', 'сим карт', 'телефон', 'смартфон', 'ремонт телефон', 'роуминг', '=смс', 'билайн', 'кселл', 'kcell',
    'теле2', 'tele2', 'алтел', 'altel',
  ],
  Одежда: [
    'одежд', 'обув', 'куртк', 'пуховик', 'пальто', '=шуба', '=шубу', 'дубленк', 'дублёнк', 'кроссовк', '=кеды',
    'туфл', 'ботин', 'сапог', 'босонож', 'тапоч', 'тапк', 'джинс', '=брюки', 'шорт', '=юбка', '=юбку', '=юбки', 'платье', 'рубашк',
    'блузк', 'футболк', 'свитер', 'кофт', 'толстовк', 'худи', 'костюм', 'пиджак', 'носк', 'колготк', 'нижн бель',
    'шапк', 'шарф', 'перчатк', '=ремень', 'сумк', 'рюкзак', 'химчистк', 'ателье', 'пошив', 'zara', 'waikiki',
  ],
  Развлечения: [
    '=кино', 'кинотеатр', 'кинопоиск', 'концерт', 'театр', 'цирк', 'музей', 'выставк', 'экскурс', 'зоопарк',
    'аттракцион', 'квест', 'боулинг', 'бильярд', 'пейнтбол', 'караоке', 'каток', 'горнолыжн', 'шымбулак', 'медеу',
    '=игры', '=игра', 'playstation', 'xbox', 'steam', 'подписк', 'netflix', 'нетфликс', 'spotify', 'спотифай',
    'youtube', 'ютуб', '=ivi', 'okko', '=бар', '=паб', 'ночн клуб', 'кальян', 'вечеринк', 'книг', 'путешеств',
    'отел', 'гостиниц', 'хостел', '=тур', 'турпут',
  ],
  Подарки: ['подар', '=цветы', 'букет', 'день рожден', 'сувенир', 'открытк', 'поздрав', 'юбилей', 'свадьб', '=той', 'игрушк'],
  Красота: [
    'парикмахер', 'барбершоп', 'стрижк', 'окрашиван', 'краск волос', 'мелирован', 'укладк', 'маникюр', 'педикюр',
    'ногт', 'салон красот', 'косметолог', 'косметик', '=брови', 'ресниц', 'депиляц', 'эпиляц', 'шугаринг',
    'солярий', '=спа', 'визаж', 'шампун', 'бальзам', 'крем', '=духи', 'парфюм', 'помад', '=тушь', 'бритв',
  ],
}

// Проверяет, есть ли в словах текста слово словаря: по началу или целиком
function hasWord(words, stem) {
  const exact = stem.startsWith('=')
  const word = exact ? stem.slice(1) : stem
  return exact || word.length <= 3 ? words.includes(word) : words.some((item) => item.startsWith(word))
}

// Находит категорию по словарю; при равенстве важнее запись из большего числа слов, затем порядок словаря
function findByWords(text) {
  const words = text.trim().split(' ')
  let best = null
  for (const [category, entries] of Object.entries(WORDS)) {
    for (const entry of entries) {
      const stems = entry.split(' ')
      if (stems.every((stem) => hasWord(words, stem)) && (!best || stems.length > best.size)) best = { category, size: stems.length }
    }
  }
  return best?.category ?? null
}

// Сравнивает категории по названию на экране без учёта регистра
function sameCategory(first, second) {
  return categoryName(first).toLocaleLowerCase('ru-RU') === categoryName(second).toLocaleLowerCase('ru-RU')
}

// Приводит текст к словам в нижнем регистре, чтобы искать целые слова
export function normalize(text) {
  return ` ${text.toLocaleLowerCase('ru-RU').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `
}

// Отделяет метки в конце строки: «кофе 1200 #алматы» → «кофе 1200» и «#алматы»
function splitTrailingTags(text) {
  const words = text.split(' ')
  let end = words.length
  while (end > 1 && TAG_WORD.test(words[end - 1])) end -= 1
  return { text: words.slice(0, end).join(' '), tags: words.slice(end).join(' ') }
}

// Находит все отдельные числа в тексте
function findNumbers(text) {
  return [...text.matchAll(AMOUNT_ANYWHERE)].map((match) => ({ found: match[0], amount: match[1], index: match.index }))
}

// Проверяет, похоже ли число на сумму, а не на количество
function isLargeNumber(amount) {
  const value = parseAmount(amount)
  return value === null || value >= SMALL_NUMBER * 100 || value <= -SMALL_NUMBER * 100
}

// Выбирает сумму: в конце или в начале строки, иначе единственное число; conflict — несколько сумм
function pickAmount(text) {
  const numbers = findNumbers(text)
  const large = numbers.filter((number) => isLargeNumber(number.amount))
  const edgeMatch = text.match(AMOUNT_AT_END) ?? text.match(AMOUNT_AT_START)
  const edge = edgeMatch && { found: edgeMatch[0], amount: edgeMatch[1] }
  // Число с краю — сумма, если других похожих на сумму чисел нет
  if (edge && isLargeNumber(edge.amount)) {
    const others = large.filter((number) => number.amount !== edge.amount)
    return others.length ? { conflict: [...others.map((number) => number.amount), edge.amount] } : edge
  }
  // Маленькое число с краю — количество, если в тексте есть одно большое: «2 кофе 1200 с собой»
  if (large.length === 1) return large[0]
  if (large.length > 1) return { conflict: large.map((number) => number.amount) }
  if (edge) return edge
  return numbers.length === 1 ? numbers[0] : null
}

// Убирает сумму из текста и лишние пробелы перед знаками препинания
function removeAmount(text, found) {
  return text.replace(found, ' ').replace(/ +/g, ' ').replace(/ ([!?.,;:)])/g, '$1').replace(/\( /g, '(').trim()
}

// Записывает сумму для подсказки: 1 200
function showAmount(amount) {
  const value = parseAmount(amount)
  return value === null ? amount : formatNumber(value / 100)
}

// Делит строку «вчера кофе 1 200 #алматы» на дату, комментарий и сумму и проверяет их
export function parseQuickEntry(value, today) {
  const { date, rest } = extractDate(value.trim().replace(/\s+/g, ' '), today)
  if (rest === '') return { amount: '', comment: '', date, error: 'Напишите, на что и сколько потратили' }
  const { text, tags } = splitTrailingTags(rest)
  const picked = pickAmount(text)
  if (picked?.conflict) {
    const list = picked.conflict.map(showAmount)
    return { amount: '', comment: rest, date, error: `Нашли несколько сумм: ${list.slice(0, -1).join(', ')} и ${list.at(-1)}. Оставьте одну` }
  }
  if (!picked) {
    const error = date
      ? `Дату ${formatDate(date)} поняли. Добавьте сумму, например: ${rest} 5 000`
      : 'Добавьте сумму, например: Кофе 1 200'
    return { amount: '', comment: rest, date, error }
  }
  const amount = picked.amount
  const comment = `${removeAmount(text, picked.found)} ${tags}`.trim()
  const dateError = !date ? '' : date > today ? 'Дата не должна быть в будущем' : date < MIN_DATE ? OLD_DATE_ERROR : ''
  return { amount, comment, date, error: shortYearError(text, today) || newExpenseAmountError(amount) || newExpenseCommentError(comment) || dateError }
}

// Дата с годом из двух цифр: «01.01.99»
const SHORT_YEAR = /(?:^| )(\d{1,2})\.(\d{2})\.(\d{2})(?= |$)/

// Возвращает подсказку, если год даты записан двумя цифрами: такую дату не угадываем
function shortYearError(text, today) {
  const found = text.match(SHORT_YEAR)
  if (!found) return ''
  const [, day, month, year] = found
  const century = Number(year) <= Number(today.slice(2, 4)) ? '20' : '19'
  return `Напишите год четырьмя цифрами, например ${day.padStart(2, '0')}.${month}.${century}${year}`
}

// Подбирает категорию: по названию в тексте, по прошлой трате, по частым словам; missing — подходящей категории нет
export function guessCategory(comment, expenses, categories) {
  const text = normalize(comment)
  if (text.trim() === '') return { category: 'Другое', missing: '' }
  const named = categories
    .filter((category) => normalize(categoryName(category)).trim() !== '' && text.includes(normalize(categoryName(category))))
    .sort((first, second) => categoryName(second).length - categoryName(first).length)[0]
  if (named) return { category: named, missing: '' }
  // Новые записи хранятся первыми
  const previous = expenses.find((expense) => normalize(expense.comment) === text)
  if (previous) return { category: previous.category, missing: '' }
  const found = findByWords(text)
  if (!found) return { category: 'Другое', missing: '' }
  const existing = categories.find((category) => sameCategory(category, found))
  return existing ? { category: existing, missing: '' } : { category: 'Другое', missing: found }
}

// Подбирает категорию для траты
export function suggestCategory(comment, expenses, categories) {
  return guessCategory(comment, expenses, categories).category
}
