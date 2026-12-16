import PocketBase from 'pocketbase';

// === Типы ===

export interface Cashback {
  id: string;
  bank: string;
  month: string; // YYYY-MM
  categories: string; // "Аптеки, Такси"
  rate: number;
  max_bonus?: number;
  conditions?: string;
  user: string;
  created: string;
  updated: string;
}

export interface CashbackPrefs {
  id: string;
  my_categories: string; // "Аптеки, Такси"
  user: string;
}

export interface BankConfig {
  name: string;
  icon: string;
  color: string;
}

// === Константы ===

export const BANKS: BankConfig[] = [
  { name: 'Сбербанк', icon: '🟢', color: '#21A038' },
  { name: 'Т-Банк', icon: '🟡', color: '#FFDD2D' },
  { name: 'Альфабанк', icon: '🔴', color: '#EF3124' },
  { name: 'Альфабанк (Апельсин)', icon: '🟠', color: '#FF7E00' },
  { name: 'Газпромбанк', icon: '🔵', color: '#003DA5' },
];

export const BANK_MAP: Record<string, BankConfig> = BANKS.reduce(
  (acc, b) => ({ ...acc, [b.name]: b }),
  {} as Record<string, BankConfig>
);

// Популярные категории кэшбэка — для модалки «Мои категории»
export const POPULAR_CASHBACK_CATEGORIES: string[] = [
  'Аптеки', 'Такси', 'Супермаркеты', 'Рестораны и кафе',
  'АЗС', 'Детские товары', 'Красота и здоровье', 'Одежда и обувь',
  'Развлечения', 'Подписки', 'ЖКХ', 'Общественный транспорт',
  'Товары для дома', 'Спорт', 'Зоотовары', 'Путешествия',
  'Электроника', 'Фастфуд', 'Кофейни', 'Книги',
];

// === Утилиты ===

export function getMonthKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function formatMonth(key: string): string {
  const [y, m] = key.split('-');
  const months = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
  ];
  return `${months[parseInt(m, 10) - 1]} ${y}`;
}

export function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split('-').map(Number);
  return getMonthKey(new Date(y, m - 1 + delta, 1));
}

export function parseCategories(raw: string): string[] {
  return raw.split(',').map(c => c.trim()).filter(c => c.length > 0);
}

export function normalizeCategory(cat: string): string {
  return cat.trim().toLowerCase();
}

// Возвращает множество нормализованных «моих» категорий
export function getMyCategoriesSet(myCategoriesRaw: string): Set<string> {
  return new Set(parseCategories(myCategoriesRaw).map(normalizeCategory));
}

// Есть ли в списке категорий кэшбэка совпадение с «моими»
export function hasMyCategory(categories: string[], mySet: Set<string>): boolean {
  return categories.some(c => mySet.has(normalizeCategory(c)));
}

// === PocketBase: кэшбэки ===

export function getCashbacks(pb: PocketBase, month: string): Promise<Cashback[]> {
  return pb.collection('cashbacks').getFullList<Cashback>({
    filter: `month = "${month}" && user = "${pb.authStore.model?.id}"`,
    sort: '-created',
  });
}

export function createCashback(
  pb: PocketBase,
  data: {
    bank: string;
    month: string;
    categories: string;
    rate: number;
    max_bonus?: number;
    conditions?: string;
  }
): Promise<Cashback> {
  return pb.collection('cashbacks').create<Cashback>({
    ...data,
    user: pb.authStore.model?.id,
  });
}

export function updateCashback(
  pb: PocketBase,
  id: string,
  data: Partial<Omit<Cashback, 'id' | 'created' | 'updated' | 'user'>>
): Promise<Cashback> {
  return pb.collection('cashbacks').update<Cashback>(id, data);
}

export function deleteCashback(pb: PocketBase, id: string): Promise<void> {
  return pb.collection('cashbacks').delete(id);
}

// === PocketBase: настройки «моих категорий» ===

// Одна запись на пользователя; если нет — создаём при первом сохранении
export async function getMyCategories(pb: PocketBase): Promise<string> {
  const userId = pb.authStore.model?.id;
  if (!userId) return '';
  try {
    const rec = await pb.collection('cashback_prefs').getFirstListItem<CashbackPrefs>(
      `user = "${userId}"`
    );
    return rec.my_categories || '';
  } catch {
    return ''; // записи ещё нет
  }
}

export async function saveMyCategories(
  pb: PocketBase,
  categories: string[]
): Promise<void> {
  const userId = pb.authStore.model?.id;
  if (!userId) return;
  const value = categories.join(', ');
  try {
    const rec = await pb.collection('cashback_prefs').getFirstListItem<CashbackPrefs>(
      `user = "${userId}"`
    );
    await pb.collection('cashback_prefs').update(rec.id, { my_categories: value });
  } catch {
    await pb.collection('cashback_prefs').create({
      my_categories: value,
      user: userId,
    });
  }
}
