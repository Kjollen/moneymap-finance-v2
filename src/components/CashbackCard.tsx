import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import {
  Cashback,
  parseCategories,
  analyzeCategory,
  getEntityName,
  getEntityIcon,
} from '../lib/cashbacks';

interface CashbackCardProps {
  cashback: Cashback;
  allCashbacks: Cashback[];
  onEdit: () => void;
  onDelete: () => void;
}

export default function CashbackCard({
  cashback,
  allCashbacks,
  onEdit,
  onDelete,
}: CashbackCardProps) {
  const entityName = getEntityName(cashback);
  const entityIcon = getEntityIcon(cashback);
  const categories = parseCategories(cashback.categories);

  // Цвет рамки: зелёный для магазинов, жёлтый для банков
  const borderColor = cashback.type === 'store' ? 'border-green-400' : 'border-yellow-400';

  return (
    <div className={`bg-white rounded-xl shadow-sm border-2 ${borderColor} p-4 hover:shadow-md transition`}>
      {/* Шапка: иконка + название + процент */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{entityIcon}</span>
          <div>
            <h3 className="font-semibold text-gray-900">{entityName}</h3>
            {cashback.limit > 0 && (
              <p className="text-xs text-gray-500">
                Лимит: {cashback.limit.toLocaleString('ru-RU')} ₽/мес
              </p>
            )}
          </div>
        </div>
        <div className="text-right">
          <span className="text-2xl font-bold text-emerald-600">{cashback.percent}%</span>
        </div>
      </div>

      {/* Категории с подсветкой */}
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {categories.map((cat) => {
            const stats = analyzeCategory(cat, cashback.percent, allCashbacks);
            let badgeClass = 'bg-gray-100 text-gray-700'; // обычный
            
            if (stats.isExclusive) {
              badgeClass = 'bg-emerald-100 text-emerald-700 font-medium'; // эксклюзив
            } else if (stats.isBest && stats.count > 1) {
              badgeClass = 'bg-yellow-100 text-yellow-700 font-medium'; // лучший процент
            }

            return (
              <span
                key={cat}
                className={`px-2 py-1 rounded text-xs ${badgeClass}`}
                title={
                  stats.isExclusive
                    ? 'Только здесь'
                    : stats.isBest
                    ? `Лучший процент: ${stats.maxPercent}%`
                    : `Ещё в ${stats.count - 1} кэшбэках`
                }
              >
                {cat}
                {stats.isExclusive && ' ⭐'}
                {stats.isBest && !stats.isExclusive && ' 🔥'}
              </span>
            );
          })}
        </div>
      )}

      {/* Условия */}
      {cashback.conditions && (
        <p className="text-xs text-gray-500 mb-3 italic">{cashback.conditions}</p>
      )}

      {/* Кнопки действий */}
      <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
        <button
          onClick={onEdit}
          className="flex items-center gap-1 text-xs text-gray-600 hover:text-emerald-600 transition"
        >
          <Pencil className="w-3 h-3" />
          Изменить
        </button>
        <button
          onClick={onDelete}
          className="flex items-center gap-1 text-xs text-gray-600 hover:text-red-600 transition"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
