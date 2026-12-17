export interface Cashback {
  id: string;
  bank: string;
  categories: string;
  rate: number;
  max_bonus: number;
  conditions: string;
  month: string;
  user?: string;
  created?: string;
  updated?: string;
}

export const BANKS = [
  { name: 'Сбербанк', color: '#21A038' },
  { name: 'Т-Банк', color: '#FFDD2D' },
  { name: 'Альфабанк', color: '#EF3124' },
  { name: 'Альфабанк (Апельсин)', color: '#FF6B00' },
  { name: 'Газпромбанк', color: '#0072CE' },
  { name: 'ВТБ', color: '#003E7F' },
  { name: 'Райффайзен', color: '#009C3B' },
  { name: 'Открытие', color: '#FF7500' },
  { name: 'Россельхозбанк', color: '#00843D' },
  { name: 'Почта Банк', color: '#003DA5' },
  { name: 'Совкомбанк', color: '#1A2B88' },
  { name: 'Промсвязьбанк', color: '#009345' },
].sort((a, b) => a.name.localeCompare(b.name, 'ru'));

export const STORES = [
  { name: 'Пятёрочка', color: '#D6001C' },
  { name: 'Перекрёсток', color: '#00B140' },
  { name: 'Магнит', color: '#D40031' },
  { name: 'Вкусвилл', color: '#00A651' },
  { name: 'Лента', color: '#005BA1' },
  { name: 'Ашан', color: '#EF3124' },
  { name: "О'КЕЙ", color: '#00A651' },
  { name: 'Глобус', color: '#6C2C9B' },
  { name: 'Метро', color: '#005BA1' },
  { name: 'Дикси', color: '#E30613' },
  { name: 'Бристоль', color: '#D6001C' },
  { name: 'Красное&Белое', color: '#C8102E' },
  { name: 'Чижик', color: '#FFDD2D' },
  { name: 'Семья', color: '#00A651' },
  { name: 'Монетка', color: '#005BA1' },
].sort((a, b) => a.name.localeCompare(b.name, 'ru'));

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
export function getEntityColor(name: string): string {
  return [...BANKS, ...STORES].find(e => e.name === name)?.color ?? '#6B7280';
}
export function getEntityLetter(name: string): string {
  return name.trim().charAt(0).toUpperCase();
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
  count: number;
  maxPercent: number;
  isBest: boolean;
  isExclusive: boolean;
}
export function analyzeCategory(name: string, myRate: number, all: Cashback[]): CategoryStats {
  const matching = all.filter(cb =>
    parseCategories(cb.categories).some(c => c.toLowerCase() === name.toLowerCase())
  );
  const maxPercent = matching.length ? Math.max(...matching.map(cb => cb.rate)) : myRate;
  return {
    count: matching.length,
    maxPercent,
    isBest: myRate >= maxPercent && matching.length > 0,
    isExclusive: matching.length === 1,
  };
}
