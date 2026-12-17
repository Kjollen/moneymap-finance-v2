import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import {
  Cashback,
  BANKS,
  STORES,
  getEntities,
  getMonthKey,
} from '../lib/cashbacks';

interface CashbackFormProps {
  cashback?: Cashback | null;
  month: string;
  onSave: (data: Partial<Cashback>) => void;
  onCancel: () => void;
}

export default function CashbackForm({
  cashback,
  month,
  onSave,
  onCancel,
}: CashbackFormProps) {
  const isEdit = !!cashback;

  const [type, setType] = useState<'bank' | 'store'>(
    cashback?.type ?? 'bank'
  );
  const [bank, setBank] = useState(cashback?.bank ?? BANKS[0].name);
  const [storeName, setStoreName] = useState(
    cashback?.store_name ?? STORES[0].name
  );
  const [categories, setCategories] = useState(
    cashback?.categories ?? ''
  );
  const [percent, setPercent] = useState(
    cashback?.percent?.toString() ?? ''
  );
  const [limit, setLimit] = useState(
    cashback?.limit ? cashback.limit.toString() : ''
  );
  const [conditions, setConditions] = useState(
    cashback?.conditions ?? ''
  );

  useEffect(() => {
    // Сбросить выбор при смене типа, если текущий банк/магазин не из нового списка
    const list = getEntities(type);
    if (type === 'bank' && !BANKS.find(b => b.name === bank)) {
      setBank(BANKS[0].name);
    }
    if (type === 'store' && !STORES.find(s => s.name === storeName)) {
      setStoreName(STORES[0].name);
    }
  }, [type]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pct = parseFloat(percent);
    if (!percent || isNaN(pct) || pct <= 0) {
      alert('Введите корректный процент');
      return;
    }
    onSave({
      bank: type === 'bank' ? bank : '',
      store_name: type === 'store' ? storeName : undefined,
      type,
      categories: categories.trim(),
      percent: pct,
      limit: limit ? parseFloat(limit) : 0,
      conditions: conditions.trim(),
      month: month || getMonthKey(new Date()),
    });
  };

  const currentList = getEntities(type);
  const currentName = type === 'bank' ? bank : storeName;
  const setCurrentName = type === 'bank' ? setBank : setStoreName;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">
            {isEdit ? 'Изменить кэшбэк' : 'Новый кэшбэк'}
          </h2>
          <button
            onClick={onCancel}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Тип: Банк / Магазин */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Тип
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setType('bank')}
                className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition ${
                  type === 'bank'
                    ? 'bg-emerald-500 text-white border-emerald-500'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                🏦 Банк
              </button>
              <button
                type="button"
                onClick={() => setType('store')}
                className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition ${
                  type === 'store'
                    ? 'bg-emerald-500 text-white border-emerald-500'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                🛒 Магазин
              </button>
            </div>
          </div>

          {/* Выбор банка/магазина */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {type === 'bank' ? 'Банк' : 'Магазин'}
            </label>
            <select
              value={currentName}
              onChange={e => setCurrentName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              {currentList.map(e => (
                <option key={e.name} value={e.name}>
                  {e.icon} {e.name}
                </option>
              ))}
            </select>
          </div>

          {/* Категории */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Категории (через запятую)
            </label>
            <input
              type="text"
              value={categories}
              onChange={e => setCategories(e.target.value)}
              placeholder="Аптеки, Такси, Детские товары"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          {/* Процент */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Процент кэшбэка
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={percent}
              onChange={e => setPercent(e.target.value)}
              placeholder="5"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          {/* Лимит */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Лимит в месяц (₽, необязательно)
            </label>
            <input
              type="number"
              min="0"
              value={limit}
              onChange={e => setLimit(e.target.value)}
              placeholder="1000"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          {/* Условия */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Условия (необязательно)
            </label>
            <textarea
              value={conditions}
              onChange={e => setConditions(e.target.value)}
              placeholder="Только через приложение, до 15 числа..."
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          {/* Кнопки */}
          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 py-2 px-4 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 font-medium"
            >
              {isEdit ? 'Сохранить' : 'Добавить'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-2 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
            >
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
