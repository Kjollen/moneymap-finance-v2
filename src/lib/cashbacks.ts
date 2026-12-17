export interface Cashback {
  id: string;
  bank: string;        // название банка ИЛИ магазина
  categories: string;
  rate: number;        // процент
  max_bonus: number;   // лимит ₽
  conditions: string;
  month: string;
  user?: string;
  created?: string;
  updated?: string;
}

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

export const STORES = [
  { name: 'Пятёрочка', icon: '🛒' },
  { name: 'Перекрёсток', icon: '🛍️' },
  { name: 'Магнит', icon: '🏪' },
  { name: 'Вкусвилл', icon: '🥦' },
  { name: 'Лента', icon: '🔵' },
  { name: 'Ашан', icon: '🛒' },
  { name: "О'КЕЙ", icon: '✅' },
  { name: 'Глобус', icon: '🌍' },
  { name: 'Метро', icon: '🏬' },
  { name: 'Дикси', icon: '🛒' },
  { name: 'Бристоль', icon: '🍷' },
  { name: 'Красное&Белое', icon: '🍾' },
  { name: 'Чижик', icon: '🐦' },
  { name: 'Семья', icon: '👨‍👩‍👧' },
  { name: 'Монетка', icon: '🪙' },
];

export function isStoreName(name: string): boolean {
  return STORES.some(s => s.name === name);
}
export function getEntities(type: 'bank' | 'store') {
  return type === 'bank' ? BANKS : STORES;
}
export function getEntityType(cb: Cashback): 'bank' | 'store' {
  return isStoreName(cb.bank) ? 'store' : 'bank';
}
export function getEntityName(cb: Cashback): string {
  return cb.bank;
}
export function getEntityIcon(cb: Cashback): string {
  const list = isStoreName(cb.bank) ? STORES : BANKS;
  return list.find(e => e.name === cb.bank)?.icon ?? '💳';
}
export function getMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}
export function formatMonth(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const months = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
  return `${months[m - 1]} ${y}`;
}
export function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  return getMonthKey(new Date(y, m - 1 + delta, 1));
}
export function parseCategories(str: string): string[] {
  return str.split(',').map(s => s.trim()).filter(Boolean);
}
export interface CategoryStats {
  count: number; maxPercent: number; isBest: boolean; isExclusive: boolean;
}
export function analyzeCategory(name: string, myRate: number, all: Cashback[]): CategoryStats {
  const matching = all.filter(cb => parseCategories(cb.categories).some(c => c.toLowerCase() === name.toLowerCase()));
  const maxPercent = matching.length ? Math.max(...matching.map(cb => cb.rate)) : myRate;
  return {
    count: matching.length,
    maxPercent,
    isBest: myRate >= maxPercent && matching.length > 0,
    isExclusive: matching.length === 1,
  };
}
