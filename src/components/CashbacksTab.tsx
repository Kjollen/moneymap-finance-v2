import React, { useState, useEffect } from 'react';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { pb } from '../lib/pocketbase';
import {
  Cashback,
  getMonthKey,
  formatMonth,
  shiftMonth,
} from '../lib/cashbacks';
import CashbackCard from './CashbackCard';
import CashbackForm from './CashbackForm';

export default function CashbacksTab() {
  const [month, setMonth] = useState(getMonthKey(new Date()));
  const [filter, setFilter] = useState<'all' | 'bank' | 'store'>('all');
  const [cashbacks, setCashbacks] = useState<Cashback[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCashback, setEditingCashback] = useState<Cashback | null>(null);

  // Функция загрузки (вынесена, чтобы вызывать после сохранения/удаления)
  const fetchCashbacks = () => {
    setLoading(true);
    pb.collection('cashbacks')
      .getFullList({
        filter: `month = "${month}"`,
        sort: '-created',
      })
      .then((records) => {
        // Для старых записей, где нет поля type, подставляем 'bank'
        const typedRecords = records.map(r => ({
          ...r,
          type: r.type || 'bank',
        })) as Cashback[];
        setCashbacks(typedRecords);
      })
      .catch((err) => console.error('Ошибка загрузки кэшбэков:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCashbacks();
  }, [month]);

  const handleSave = async (data: Partial<Cashback>) => {
    try {
      if (editingCashback) {
        await pb.collection('cashbacks').update(editingCashback.id, data);
      } else {
        await pb.collection('cashbacks').create({ ...data, month });
      }
      setShowForm(false);
      setEditingCashback(null);
      fetchCashbacks(); // Обновляем список
    } catch (err) {
      console.error('Ошибка сохранения:', err);
      alert('Не удалось сохранить');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Удалить этот кэшбэк?')) return;
    try {
      await pb.collection('cashbacks').delete(id);
      fetchCashbacks();
    } catch (err) {
      console.error('Ошибка удаления:', err);
      alert('Не удалось удалить');
    }
  };

  // Фильтрация
  const filteredCashbacks = cashbacks.filter(cb => {
    if (filter === 'all') return true;
    return cb.type === filter;
  });

  return (
    <div className="p-4 max-w-4xl mx-auto">
      {/* Заголовок и переключатель месяцев */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Кэшбэки</h1>
        <div className="flex items-center gap-3 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setMonth(shiftMonth(month, -1))}
            className="p-1 hover:bg-white rounded shadow-sm transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="font-medium text-sm min-w-[120px] text-center">
            {formatMonth(month)}
          </span>
          <button
            onClick={() => setMonth(shiftMonth(month, 1))}
            className="p-1 hover:bg-white rounded shadow-sm transition"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Фильтр: Все / Банки / Магазины */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { id: 'all', label: 'Все' },
          { id: 'bank', label: '🏦 Банки' },
          { id: 'store', label: '🛒 Магазины' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as 'all' | 'bank' | 'store')}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${
              filter === tab.id
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Список карточек */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">Загрузка...</div>
      ) : filteredCashbacks.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          {filter === 'all' 
            ? 'На этот месяц ещё нет кэшбэков. Добавьте первый!' 
            : `Нет ${filter === 'bank' ? 'банков' : 'магазинов'} на этот месяц.`}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCashbacks.map(cb => (
            <CashbackCard
              key={cb.id}
              cashback={cb}
              allCashbacks={cashbacks} // Передаем все для анализа категорий
              onEdit={() => {
                setEditingCashback(cb);
                setShowForm(true);
              }}
              onDelete={() => handleDelete(cb.id)}
            />
          ))}
        </div>
      )}

      {/* Кнопка добавления (FAB) */}
      <button
        onClick={() => {
          setEditingCashback(null);
          setShowForm(true);
        }}
        className="fixed bottom-6 right-6 w-14 h-14 bg-emerald-500 text-white rounded-full shadow-lg hover:bg-emerald-600 flex items-center justify-center transition hover:scale-105 z-40"
        title="Добавить кэшбэк"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Модальное окно формы */}
      {showForm && (
        <CashbackForm
          cashback={editingCashback}
          month={month}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingCashback(null);
          }}
        />
      )}
    </div>
  );
}
