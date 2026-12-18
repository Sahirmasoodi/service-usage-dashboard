import { ArrowUpRight, Info } from 'lucide-react';
import { formatPercent } from '../../../utils/formatters.js';

export default function TrendInsight({ insights, services }) {
  const insight = insights[0];
  const hasTrend = services.some(service => service.trend);
  const Icon = insight ? ArrowUpRight : Info;

  return (
    <section className={'flex items-start gap-3 rounded-lg border p-4 ' +
      (insight ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-slate-200 bg-white text-slate-700')}>
      <Icon size={20} aria-hidden="true" className="mt-0.5 shrink-0" />
      <div>
        <h2 className="font-semibold">
          {insight ? insight.service + ' needs attention' : hasTrend ? 'No notable weekly error-rate increase' : 'Not enough comparable history'}
        </h2>
        <p className="mt-1 text-sm leading-relaxed">
          {insight
            ? <>Error rate rose from {formatPercent(insight.trend.previous)} to {formatPercent(insight.trend.current)} (+{insight.trend.change.toFixed(2)} pp) in the latest seven days compared with the previous seven. Investigate recent failures.</>
            : 'Trend checks require 14 consecutive days and flag increases of at least 0.10 percentage points.'}
        </p>
      </div>
    </section>
  );
}
