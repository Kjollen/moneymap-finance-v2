import { useState, useEffect } from 'react';
import PocketBase from 'pocketbase';
import { Cashback, BANKS, getMonthKey, formatMonth } from '../lib/cashbacks';

interface Props {
  pb: PocketBase;
  cashback?: Cashback | null; // если есть — редактирование, иначе — создание
  currentMonth: string;
  onClose: () => void;
  onSaved: () => void;
}

export default function CashbackForm({ pb, cashback, currentMonth, onClose, onSaved }: Props) {
  const [bank, setBank] = useState(cashback?.bank ?? BANKS[0].name);
  const [month, setMonth] = useState(cashback?.month ?? currentMonth);
  const [categories, setCategories] = useState(cashback?.categories ?? '');
  const [rate, setRate] = useState(cashback?.rate?.toString() ?? '5');
  const [maxBonus, setMaxBonus] = useState(cashback?.max_bonus?.toString() ?? '');
  const [conditions, setConditions] = useState(cashback?.conditions ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEdit = !!cashback;

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const data = {
      bank,
      month,
      categories: categories.trim(),
      rate: parseFloat(rate.replace(',', '.')) || 0,
      max_bonus: maxBonus ? parseFloat(maxBonus.replace(',', '.')) : undefined,
      conditions: conditions.trim() || undefined,
    };

    try {
      if (isEdit && cashback) {
        await pb.collection('cashbacks').update(cashback.id, data);
      } else {
        await pb.collection('cashbacks').create({ ...data, user: pb.authStore.model?.id });
      }
      onSaved();
    } catch (err: any) {
      setError(err?.message || 'Ошибка сохранения');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
         onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
           onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEdit ? 'Редактировать кэшбэк' : 'Новый кэшбэк'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-500 text-xl">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="bg-red-50 text-red-700 text-sm rounded-lg px-3 py-2">{error}</div>
          )}

          {/* Банк */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Банк</label>
            <select
              value={bank}
              onChange={e => setBank(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {BANKS.map(b => (
                <option key={b.name} value={b.name}>{b.icon} {b.name}</option>
              ))}
            </select>
          </div>

          {/* Месяц */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Месяц</label>
            <input
              type="month"
              value={month}
              onChange={e => setMonth(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          {/* Ставка + Максимум */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ставка, %</label>
              <input
                type="text"
                inputMode="decimal"
                value={rate}
                onChange={e => setRate(e.target.value)}
                placeholder="5"
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Максимум бонусов, ₽</label>
              <input
                type="text"
                inputMode="decimal"
                value={maxBonus}
                onChange={e => setMaxBonus(e.target.value)}
                placeholder="1000"
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>

          {/* Категории */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Категории <span className="text-gray-400 font-normal">(через запятую)</span>
            </label>
            <input
              type="text"
              value={categories}
              onChange={e => setCategories(e.target.value)}
              placeholder="Аптеки, Такси, Детские товары"
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          {/* Условия */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Условия <span className="text-gray-400 font-normal">(необязательно)</span>
            </label>
            <textarea
              value={conditions}
              onChange={e => setConditions(e.target.value)}
              placeholder="Только через приложение, до 15 числа..."
              rows={2}
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
            />
          </div>

          {/* Кнопки */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-gray-200 py-2.5 font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={loading || !categories.trim() || !rate}
              className="flex-1 rounded-xl bg-violet-600 py-2.5 font-medium text-white hover:bg-violet-700 transition disabled:opacity-50"
            >
              {loading ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
