import {
  Cashback, BANK_MAP, parseCategories,
  hasMyCategory, normalizeCategory,
} from '../lib/cashbacks';

interface Props {
  cashback: Cashback;
  myCategories: Set<string>; // нормализованные
  onEdit: (c: Cashback) => void;
  onDelete: (id: string) => void;
}

export default function CashbackCard({ cashback, myCategories, onEdit, onDelete }: Props) {
  const bank = BANK_MAP[cashback.bank] ?? { icon: '🏦', color: '#6B7280' };
  const categories = parseCategories(cashback.categories);
  const hasMatch = hasMyCategory(categories, myCategories);

  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4
                 flex flex-col gap-3 relative overflow-hidden"
      style={{ borderLeft: `4px solid ${bank.color}` }}
    >
      {/* Шапка: банк + ставка */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
            style={{ backgroundColor: `${bank.color}1A` }}
          >
            {bank.icon}
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-gray-900 truncate">{cashback.bank}</div>
            <div className="text-xs text-gray-500">
              {cashback.max_bonus ? `до ${cashback.max_bonus.toLocaleString('ru-RU')} ₽` : 'без лимита'}
            </div>
          </div>
        </div>
        <div
          className="px-2.5 py-1 rounded-lg font-bold text-sm shrink-0"
          style={{ backgroundColor: `${bank.color}1A`, color: bank.color }}
        >
          {cashback.rate}%
        </div>
      </div>

      {/* Категории */}
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat, i) => {
          const isMine = myCategories.has(normalizeCategory(cat));
          return (
            <span
              key={i}
              className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                isMine
                  ? 'bg-violet-100 text-violet-700'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {isMine && '⭐ '}{cat}
            </span>
          );
        })}
      </div>

      {/* Условия */}
      {cashback.conditions && (
        <div className="text-xs text-gray-500 bg-amber-50 rounded-lg px-2.5 py-1.5">
          ⚠️ {cashback.conditions}
        </div>
      )}

      {/* Индикатор совпадения + действия */}
      <div className="flex items-center justify-between pt-1 border-t border-gray-50">
        {hasMatch ? (
          <span className="text-xs font-semibold text-violet-600">
            🔥 Совпадает с вашими категориями
          </span>
        ) : (
          <span />
        )}
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(cashback)}
            className="text-xs text-gray-500 hover:text-violet-600 px-2 py-1 rounded-lg hover:bg-gray-50 transition"
          >
            ✏️ Изменить
          </button>
          <button
            onClick={() => onDelete(cashback.id)}
            className="text-xs text-gray-500 hover:text-red-500 px-2 py-1 rounded-lg hover:bg-gray-50 transition"
          >
            🗑
          </button>
        </div>
      </div>
    </div>
  );
}
