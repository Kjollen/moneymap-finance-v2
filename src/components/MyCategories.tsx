import { useState, useEffect } from 'react';
import pb from '../lib/pocketbase';
import { useAuth } from '../contexts/AuthContext';
import {
  POPULAR_CASHBACK_CATEGORIES,
  getMyCategories,
  saveMyCategories,
  parseCategories,
} from '../lib/cashbacks';

interface Props {
  onClose: () => void;
  onSaved: () => void;
}

export default function MyCategories({ onClose, onSaved }: Props) {
  const { user } = useAuth();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const raw = await getMyCategories(pb);
      const list = parseCategories(raw).map(c => c.trim().toLowerCase());
      setSelected(new Set(list));
      setLoading(false);
    })();

    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [onClose]);

  const toggle = (cat: string) => {
    const next = new Set(selected);
    const key = cat.trim().toLowerCase();
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setSelected(next);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveMyCategories(pb, Array.from(selected).sort());
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
         onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col"
           onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Мои категории</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Отметьте категории, которые вам важны — они будут подсвечиваться в кэшбэках
            </p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-500 text-xl">×</button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="text-center text-gray-500 py-8">Загрузка...</div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {POPULAR_CASHBACK_CATEGORIES.map(cat => {
                const isSelected = selected.has(cat.toLowerCase());
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggle(cat)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition border ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-emerald-300'
                    }`}
                  >
                    {isSelected && '✓ '}{cat}
                  </button>
                );
              })}
            </div>
          )}

          {selected.size > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="text-xs text-gray-500 mb-2">Выбрано: {selected.size}</div>
              <div className="flex flex-wrap gap-1.5">
                {Array.from(selected).sort().map(cat => (
                  <span key={cat} className="px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-700">
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-white border-t border-gray-100 px-5 py-3 flex gap-2 rounded-b-2xl">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-gray-200 py-2.5 font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            Отмена
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 rounded-xl bg-emerald-600 py-2.5 font-medium text-white hover:bg-emerald-700 transition disabled:opacity-50"
          >
            {saving ? 'Сохранение...' : 'Сохранить'}
          </button>
        </div>
      </div>
    </div>
  );
}
