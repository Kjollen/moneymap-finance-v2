import { formatMonth, shiftMonth } from '../lib/cashbacks';

interface Props {
  month: string; // YYYY-MM
  onChange: (month: string) => void;
}

export default function MonthSwitcher({ month, onChange }: Props) {
  const isCurrent = month === formatMonthKeyNow();

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => onChange(shiftMonth(month, -1))}
        className="w-9 h-9 rounded-xl bg-white border border-gray-200 text-gray-600
                   hover:bg-gray-50 active:scale-95 transition text-lg font-bold"
        aria-label="Предыдущий месяц"
      >
        ‹
      </button>

      <div className="min-w-[160px] text-center font-semibold text-gray-800">
        {formatMonth(month)}
        {!isCurrent && (
          <button
            onClick={() => onChange(formatMonthKeyNow())}
            className="block mx-auto mt-0.5 text-xs text-violet-600 hover:underline"
          >
            вернуться к текущему
          </button>
        )}
      </div>

      <button
        onClick={() => onChange(shiftMonth(month, 1))}
        className="w-9 h-9 rounded-xl bg-white border border-gray-200 text-gray-600
                   hover:bg-gray-50 active:scale-95 transition text-lg font-bold"
        aria-label="Следующий месяц"
      >
        ›
      </button>
    </div>
  );
}

function formatMonthKeyNow(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
