import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Cashback, BANKS, STORES, getEntities, getMonthKey, isStoreName, getEntityColor, getEntityLetter } from '../lib/cashbacks';

interface Props {
  cashback?: Cashback | null;
  month: string;
  onSave: (data: Partial<Cashback>) => void;
  onCancel: () => void;
}

export default function CashbackForm({ cashback, month, onSave, onCancel }: Props) {
  const isEdit = !!cashback;
  const [type, setType] = useState<'bank' | 'store'>(cashback ? (isStoreName(cashback.bank) ? 'store' : 'bank') : 'bank');
  const [bank, setBank] = useState(cashback && !isStoreName(cashback.bank) ? cashback.bank : BANKS[0].name);
  const [storeName, setStoreName] = useState(cashback && isStoreName(cashback.bank) ? cashback.bank : STORES[0].name);
  const [categories, setCategories] = useState(cashback?.categories ?? '');
  const [percent, setPercent] = useState(cashback?.rate?.toString() ?? '');
  const [limit, setLimit] = useState(cashback?.max_bonus ? cashback.max_bonus.toString() : '');
  const [conditions, setConditions] = useState(cashback?.conditions ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pct = parseFloat(percent);
    if (!percent || isNaN(pct) || pct <= 0) { alert('Введите корректный процент'); return; }
    onSave({
      bank: type === 'bank' ? bank : storeName,
      categories: categories.trim(),
      rate: pct,
      max_bonus: limit ? parseFloat(limit) : 0,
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
          <h2 className="text-lg font-semibold">{isEdit ? 'Изменить кэшбэк' : 'Новый кэшбэк'}</h2>
          <button onClick={onCancel} className="p-1 hover:bg-gray-100 rounded"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Тип</label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setType('bank')} className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium ${type === 'bank' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}>🏦 Банк</button>
              <button type="button" onClick={() => setType('store')} className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium ${type === 'store' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}>🛒 Магазин</button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{type === 'bank' ? 'Банк' : 'Магазин'}</label>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full text-white font-bold shrink-0" style={{ backgroundColor: getEntityColor(currentName) }}>
                {getEntityLetter(currentName)}
              </span>
              <select value={currentName} onChange={e => setCurrentName(e.target.value)} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500">
                {currentList.map(e => <option key={e.name} value={e.name}>{e.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Категории (через запятую)</label>
            <input type="text" value={categories} onChange={e => setCategories(e.target.value)} placeholder="Аптеки, Такси, Детские товары" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Процент кэшбэка</label>
            <input type="number" step="0.1" min="0" value={percent} onChange={e => setPercent(e.target.value)} placeholder="5" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Лимит в месяц (₽, необязательно)</label>
            <input type="number" min="0" value={limit} onChange={e => setLimit(e.target.value)} placeholder="1000" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Условия (необязательно)</label>
            <textarea value={conditions} onChange={e => setConditions(e.target.value)} placeholder="Только через приложение, до 15 числа..." rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" className="flex-1 py-2 px-4 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 font-medium">{isEdit ? 'Сохранить' : 'Добавить'}</button>
            <button type="button" onClick={onCancel} className="flex-1 py-2 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium">Отмена</button>
          </div>
        </form>
      </div>
    </div>
  );
}
