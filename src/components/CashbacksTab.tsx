import React, { useState, useEffect } from 'react';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import pb from '../lib/pocketbase';
import { Cashback, getMonthKey, formatMonth, shiftMonth, getEntityType } from '../lib/cashbacks';
import CashbackCard from './CashbackCard';
import CashbackForm from './CashbackForm';

export default function CashbacksTab() {
  const [month, setMonth] = useState(getMonthKey(new Date()));
  const [filter, setFilter] = useState<'all' | 'bank' | 'store'>('all');
  const [cashbacks, setCashbacks] = useState<Cashback[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCashback, setEditingCashback] = useState<Cashback | null>(null);

const fetchCashbacks = () => {
  setLoading(true);
  pb.collection('cashbacks')
    .getFullList({ filter: `month = "${month}"`, sort: '-created' })
    .then(records => {
      const sorted = (records as unknown as Cashback[]).sort((a, b) => {
        // Сначала по алфавиту (банк/магазин)
        const nameCompare = a.bank.localeCompare(b.bank, 'ru');
        if (nameCompare !== 0) return nameCompare;
        // Внутри одного — по убыванию процента
        return b.rate - a.rate;
      });
      setCashbacks(sorted);
    })
    .catch(err => console.error('Ошибка загрузки:', err))
    .finally(() => setLoading(false));
};

  useEffect(() => { fetchCashbacks(); }, [month]);

  const handleSave = async (data: Partial<Cashback>) => {
    try {
      if (editingCashback) {
        await pb.collection('cashbacks').update(editingCashback.id, data);
      } else {
        await pb.collection('cashbacks').create({ ...data, user: pb.authStore.record?.id });
      }
      setShowForm(false);
      setEditingCashback(null);
      fetchCashbacks();
    } catch (err) {
      console.error('Ошибка сохранения:', err);
      alert('Не удалось сохранить');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Удалить этот кэшбэк?')) return;
    try { await pb.collection('cashbacks').delete(id); fetchCashbacks(); }
    catch (err) { console.error('Ошибка удаления:', err); alert('Не удалось удалить'); }
  };

  const filtered = cashbacks.filter(cb => filter === 'all' || getEntityType(cb) === filter);

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Кэшбэки</h1>
        <div className="flex items-center gap-3 bg-gray-100 rounded-lg p-1">
          <button onClick={() => setMonth(shiftMonth(month, -1))} className="p-1 hover:bg-white rounded shadow-sm"><ChevronLeft className="w-5 h-5" /></button>
          <span className="font-medium text-sm min-w-[120px] text-center">{formatMonth(month)}</span>
          <button onClick={() => setMonth(shiftMonth(month, 1))} className="p-1 hover:bg-white rounded shadow-sm"><ChevronRight className="w-5 h-5" /></button>
        </div>
      </div>
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[{ id: 'all', label: 'Все' }, { id: 'bank', label: '🏦 Банки' }, { id: 'store', label: '🛒 Магазины' }].map(tab => (
          <button key={tab.id} onClick={() => setFilter(tab.id as any)} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${filter === tab.id ? 'bg-emerald-500 text-white shadow-sm' : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'}`}>{tab.label}</button>
        ))}
      </div>
      {loading ? <div className="text-center py-12 text-gray-500">Загрузка...</div>
        : filtered.length === 0 ? <div className="text-center py-12 text-gray-500">{filter === 'all' ? 'На этот месяц ещё нет кэшбэков. Добавьте первый!' : `Нет ${filter === 'bank' ? 'банков' : 'магазинов'} на этот месяц.`}</div>
        : <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map(cb => (
              <CashbackCard key={cb.id} cashback={cb} allCashbacks={cashbacks}
                onEdit={() => { setEditingCashback(cb); setShowForm(true); }}
                onDelete={() => handleDelete(cb.id)} />
            ))}
          </div>}
      <button onClick={() => { setEditingCashback(null); setShowForm(true); }} className="fixed bottom-6 right-6 w-14 h-14 bg-emerald-500 text-white rounded-full shadow-lg hover:bg-emerald-600 flex items-center justify-center z-40"><Plus className="w-6 h-6" /></button>
      {showForm && <CashbackForm cashback={editingCashback} month={month} onSave={handleSave} onCancel={() => { setShowForm(false); setEditingCashback(null); }} />}
    </div>
  );
}
