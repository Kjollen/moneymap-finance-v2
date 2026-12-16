import { useState, useEffect } from 'react';
import PocketBase from 'pocketbase';
import {
  Cashback,
  getMonthKey,
  getCashbacks,
  deleteCashback,
  parseCategories,
  getMyCategoriesSet,
  getMyCategories,
} from '../lib/cashbacks';
import MonthSwitcher from './MonthSwitcher';
import CashbackCard from './CashbackCard';
import CashbackForm from './CashbackForm';
import MyCategories from './MyCategories';

interface Props {
  pb: PocketBase;
}

export default function CashbacksTab({ pb }: Props) {
  const [month, setMonth] = useState(getMonthKey(new Date()));
  const [items, setItems] = useState<Cashback[]>([]);
  const [myCategoriesRaw, setMyCategoriesRaw] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Cashback | null>(null);
  const [showPrefs, setShowPrefs] = useState(false);

  const mySet = getMyCategoriesSet(myCategoriesRaw);

  const load = async () => {
    setLoading(true);
    try {
      const [cashbacks, prefsRaw] = await Promise.all([
        getCashbacks(pb, month),
        getMyCategories(pb),
      ]);
      setItems(cashbacks);
      setMyCategoriesRaw(prefsRaw);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [month]);

  const handleDelete = async (id: string) => {
    if (!confirm('Удалить этот кэшбэк?')) return;
    try {
      await deleteCashback(pb, id);
      setItems(prev => prev.filter(c => c.id !== id));
    } catch (e) {
      alert('Ошибка удаления');
    }
  };

  const handleSaved = () => {
    setShowForm(false);
    setEditing(null);
    load();
  };

  const openEdit = (c: Cashback) => { setEditing(c); setShowForm(true); };
  const openCreate = () => { setEditing(null); setShowForm(true); };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      {/* Шапка */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Кэшбэки</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Все предложения банков в одном месте
          </p>
        </div>
        <MonthSwitcher month={month} onChange={setMonth} />
      </div>

      {/* Кнопки действий */}
      <div className="flex gap-2 mb-5">
        <button
          onClick={openCreate}
          className="flex-1 rounded-xl bg-violet-600 text-white py-2.5 font-medium hover:bg-violet-700 transition flex items-center justify-center gap-2"
        >
          <span className="text-lg">+</span> Добавить кэшбэк
        </button>
        <button
          onClick={() => setShowPrefs(true)}
          className="rounded-xl border border-gray-200 bg-white text-gray-700 px-4 py-2.5 font-medium hover:bg-gray-50 transition flex items-center gap-1.5"
        >
          ⚙️ Мои категории
          {mySet.size > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-700 text-xs font-semibold">
              {mySet.size}
            </span>
          )}
        </button>
      </div>

      {/* Список */}
      {loading ? (
        <div className="text-center text-gray-500 py-12">Загрузка...</div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-10 text-center">
          <div className="text-4xl mb-2">💳</div>
          <div className="font-medium text-gray-900 mb-1">
            На {month === getMonthKey(new Date()) ? 'этот' : 'выбранный'} месяц пока ничего нет
          </div>
          <div className="text-sm text-gray-500 mb-4">
            Добавьте кэшбэки по своим банкам, чтобы не бегать по приложениям
          </div>
          <button
            onClick={openCreate}
            className="rounded-xl bg-violet-600 text-white px-5 py-2 font-medium hover:bg-violet-700 transition"
          >
            + Добавить первый кэшбэк
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map(c => (
            <CashbackCard
              key={c.id}
              cashback={c}
              myCategories={mySet}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Модалки */}
      {showForm && (
        <CashbackForm
          pb={pb}
          cashback={editing}
          currentMonth={month}
          onClose={() => { setShowForm(false); setEditing(null); }}
          onSaved={handleSaved}
        />
      )}
      {showPrefs && (
        <MyCategories
          pb={pb}
          onClose={() => setShowPrefs(false)}
          onSaved={() => { setShowPrefs(false); load(); }}
        />
      )}
    </div>
  );
}
