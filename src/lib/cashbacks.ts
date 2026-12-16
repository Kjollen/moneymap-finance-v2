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

export interface BankConfig {
  name: string;
  icon: string;
  color: string; // фирменный цвет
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
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];
  return `${months[parseInt(m, 10) - 1]} ${y}`;
}

export function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split('-').map(Number);
  const date = new Date(y, m - 1 + delta, 1);
  return getMonthKey(date);
}

export function parseCategories(raw: string): string[] {
  return raw
    .split(',')
    .map(c => c.trim())
    .filter(c => c.length > 0);
}

export function normalizeCategory(cat: string): string {
  return cat.trim().toLowerCase();
}

// === PocketBase клиент ===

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
