import {useState} from 'react';
import {formatINR} from '../utils/format';

interface DailyDatum {
  label: string;
  revenue: number;
  orders: number;
}

export function RevenueBarChart({data}: {data: DailyDatum[]}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const maxRevenue = Math.max(1000, ...data.map((d) => d.revenue));

  return (
    <div className="bg-white border border-[#E3E5DE] rounded-xl p-5 flex flex-col">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h3 className="text-sm font-semibold text-[#16241B]">Revenue Trend (Last 7 Days)</h3>
          <p className="text-xs text-[#58695E]">Daily gross sales excluding cancelled orders</p>
        </div>
        {hovered !== null && data[hovered] && (
          <div className="text-right text-xs">
            <p className="font-semibold text-[#145335] tabular-nums">
              {formatINR(data[hovered].revenue)}
            </p>
            <p className="text-[#58695E] tabular-nums">
              {data[hovered].label} · {data[hovered].orders} order
              {data[hovered].orders === 1 ? '' : 's'}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-end gap-2 sm:gap-4 h-52 pt-4 pb-2 px-1 border-b border-[#ECEDE8]">
        {data.map((item, idx) => {
          const heightPct = item.revenue > 0 ? Math.max(8, Math.round((item.revenue / maxRevenue) * 100)) : 3;
          const isHovered = hovered === idx;
          return (
            <div
              key={item.label}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer"
            >
              <span
                className={`text-[10px] font-semibold tabular-nums mb-1 transition-opacity ${
                  isHovered ? 'opacity-100 text-[#145335]' : 'opacity-0 sm:group-hover:opacity-100 text-[#58695E]'
                }`}
              >
                {item.revenue > 0 ? formatINR(item.revenue) : '₹0'}
              </span>
              <div
                style={{height: `${heightPct}%`}}
                className={`w-full max-w-[44px] rounded-t-md transition-all duration-200 ${
                  item.revenue === 0
                    ? 'bg-[#EAECE7]'
                    : isHovered
                    ? 'bg-[#145335]'
                    : 'bg-[#1B6B44]'
                }`}
              />
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 sm:gap-4 pt-2.5 px-1">
        {data.map((item) => (
          <div key={item.label} className="flex-1 text-center text-[11px] font-medium text-[#58695E] truncate">
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}

interface CategoryDatum {
  name: string;
  revenue: number;
  units: number;
}

export function CategorySalesChart({data}: {data: CategoryDatum[]}) {
  const maxVal = Math.max(100, ...data.map((d) => d.revenue));

  return (
    <div className="bg-white border border-[#E3E5DE] rounded-xl p-5 flex flex-col">
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-[#16241B]">Sales by Category</h3>
        <p className="text-xs text-[#58695E]">Revenue distribution across aisles</p>
      </div>

      {data.length === 0 ? (
        <p className="text-xs text-[#58695E] py-10 text-center">No sales recorded yet.</p>
      ) : (
        <div className="space-y-3.5">
          {data.map((item) => {
            const pct = Math.max(4, Math.round((item.revenue / maxVal) * 100));
            return (
              <div key={item.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium text-[#16241B] truncate">{item.name}</span>
                  <span className="text-[#58695E] tabular-nums shrink-0">
                    <span className="font-semibold text-[#16241B]">{formatINR(item.revenue)}</span> · {item.units} sold
                  </span>
                </div>
                <div className="h-2.5 w-full bg-[#EEF2ED] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1B6B44] rounded-full transition-all duration-300"
                    style={{width: `${pct}%`}}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
