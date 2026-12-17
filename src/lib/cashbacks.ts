// Типы для кэшбэков
export interface Cashback {
  id: string;
  bank: string;
  store_name?: string;       // для магазинов
  type?: 'bank' | 'store';   // дефолт 'bank' для старых записей
  categories: string;
  percent: number;
  limit: number;
  conditions: string;
  month: string;             // формат YYYY-MM
  created?: string;
  updated?: string;
}

export interface CashbackPrefs {
  myCategories: string[];
}

// Банки
export const BANKS = [
  { name: 'Сбербанк', icon: '🟢' },
  { name: 'Т-Банк', icon: '🟡' },
  { name: 'Альфабанк', icon: '🔴' },
  { name: 'Альфабанк (Апельсин)', icon: '🟠' },
  { name: 'Газпромбанк', icon: '🔵' },
  { name: 'ВТБ', icon: '🔷' },
  { name: 'Райффайзен', icon: '🟣' },
  { name: 'Открытие', icon: '🟤' },
  { name: 'Россельхозбанк', icon: '🌾' },
  { name: 'Почта Банк', icon: '📮' },
  { name: 'Совкомбанк', icon: '⚫' },
  { name: 'Промсвязьбанк', icon: '🏦' },
];

// Магазины
export const STORES = [
  { name: 'Пятёрочка', icon: '🛒' },
  { name: 'Перекрёсток', icon: '🛍️' },
  { name: 'Магнит', icon: '🏪' },
  { name: 'Вкусвилл', icon: '🥦' },
  { name: 'Лента', icon: '🔵' },
  { name: 'Ашан', icon: '🛒' },
  { name: 'О\'КЕЙ', icon: '✅' },
  { name: 'Глобус', icon: '🌍' },
  { name: 'Метро', icon: '🏬' },
  { name: 'Дикси', icon: '🛒' },
  { name: 'Бристоль', icon: '🍷' },
  { name: 'Красное&Белое', icon: '🍾' },
  { name: 'Чижик', icon: '🐦' },
  { name: 'Семья', icon: '👨‍👩‍👧' },
  { name: 'Монетка', icon: '🪙' },
];

// Получить список сущностей по типу
export function getEntities(type: 'bank' | 'store') {
  return type === 'bank' ? BANKS : STORES;
}

// Получить название сущности
export function getEntityName(cb: Cashback): string {
  if (cb.type === 'store' && cb.store_name) return cb.store_name;
  return cb.bank;
}

// Получить иконку сущности
export function getEntityIcon(cb: Cashback): string {
  const list = cb.type === 'store' ? STORES : BANKS;
  const name = cb.type === 'store' ? cb.store_name : cb.bank;
  const found = list.find(e => e.name === name);
  return found?.icon ?? '💳';
}

// Получить месяц в формате YYYY-MM из даты
export function getMonthKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

// Форматировать месяц для отображения
export function formatMonth(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const months = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];
  return `${months[m - 1]} ${y}`;
}

// Сдвинуть месяц на +1 или -1
export function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const date = new Date(y, m - 1 + delta, 1);
  return getMonthKey(date);
}

// Парсить категории из строки
export function parseCategories(str: string): string[] {
  return str
    .split(',')
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

// Анализ выгодности: для каждой категории считаем сколько кэшбэков её предлагают
// и какой максимальный процент
export interface CategoryStats {
  count: number;         // сколько кэшбэков предлагают эту категорию
  maxPercent: number;    // максимальный процент по этой категории
  isBest: boolean;       // является ли этот кэшбэк лучшим по категории
  isExclusive: boolean;  // категория только в этом кэшбэке
}

export function analyzeCategory(
  categoryName: string,
  cashbackPercent: number,
  allCashbacks: Cashback[]
): CategoryStats {
  const matching = allCashbacks.filter(cb =>
    parseCategories(cb.categories)
      .some(c => c.toLowerCase() === categoryName.toLowerCase())
  );
  const count = matching.length;
  const maxPercent = Math.max(...matching.map(cb => cb.percent));
  return {
    count,
    maxPercent,
    isBest: cashbackPercent >= maxPercent && count > 0,
    isExclusive: count === 1,
  };
}
