import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { Cashback, parseCategories, analyzeCategory, getEntityName, getEntityColor, getEntityLetter, getEntityType } from '../lib/cashbacks';

interface Props {
  cashback: Cashback;
  allCashbacks: Cashback[];
  onEdit: () => void;
  onDelete: () => void;
}

export default function CashbackCard({ cashback, allCashbacks, onEdit, onDelete }: Props) {
  const name = getEntityName(cashback);
  const color = getEntityColor(name);
  const letter = getEntityLetter(name);
  const isStore = getEntityType(cashback) === 'store';
  const categories = parseCategories(cashback.categories);
  const borderColor = isStore ? 'border-green-400' : 'border-yellow-400';

  return (
    <div className={`bg-white rounded-xl shadow-sm border-2 ${borderColor} p-4 hover:shadow-md transition`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-white font-bold text-base shrink-0"
            style={{ backgroundColor: color }}
          >
            {letter}
          </span>
          <div>
            <h3 className="font-semibold text-gray-900">{name}</h3>
            {cashback.max_bonus > 0 && (
              <p className="text-xs text-gray-500">Лимит: {cashback.max_bonus.toLocaleString('ru-RU')} ₽/мес</p>
            )}
          </div>
        </div>
        <span className="text-2xl font-bold text-emerald-600">{cashback.rate}%</span>
      </div>
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {categories.map(cat => {
            const s = analyzeCategory(cat, cashback.rate, allCashbacks);
            let cls = 'bg-gray-100 text-gray-700';
            if (s.isExclusive) cls = 'bg-emerald-100 text-emerald-700 font-medium';
            else if (s.isBest && s.count > 1) cls = 'bg-yellow-100 text-yellow-700 font-medium';
            return (
              <span key={cat} className={`px-2 py-1 rounded text-xs ${cls}`}
                title={s.isExclusive ? 'Только здесь' : s.isBest ? `Лучший процент: ${s.maxPercent}%` : `Ещё в ${s.count - 1} кэшбэках`}>
                {cat}{s.isExclusive && ' ⭐'}{s.isBest && !s.isExclusive && ' 🔥'}
              </span>
            );
          })}
        </div>
      )}
      {cashback.conditions && cashback.conditions !== 'N/A' && (
        <p className="text-xs text-gray-500 mb-3 italic">{cashback.conditions}</p>
      )}
      <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
        <button onClick={onEdit} className="flex items-center gap-1 text-xs text-gray-600 hover:text-emerald-600"><Pencil className="w-3 h-3" />Изменить</button>
        <button onClick={onDelete} className="flex items-center gap-1 text-xs text-gray-600 hover:text-red-600"><Trash2 className="w-3 h-3" /></button>
      </div>
    </div>
  );
}
