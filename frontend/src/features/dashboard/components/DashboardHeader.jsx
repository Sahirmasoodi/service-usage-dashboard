import { CalendarDays } from 'lucide-react';
import { formatFullDate } from '../../../utils/formatters.js';

export default function DashboardHeader({ metadata }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Service overview</h1>
        <p className="mt-1 text-slate-600">Monitor traffic, reliability and operating costs.</p>
      </div>
      {metadata && (
        <p className="flex items-center gap-2 text-xs text-slate-600">
          <CalendarDays size={16} aria-hidden="true" />
          Dataset: {formatFullDate(metadata.startDate)} – {formatFullDate(metadata.endDate)}
        </p>
      )}
    </header>
  );
}
