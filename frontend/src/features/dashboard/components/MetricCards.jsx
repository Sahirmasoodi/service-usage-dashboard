import { Activity, CircleAlert, DollarSign } from 'lucide-react';
import { formatNumber, formatPercent, formatCurrency } from '../../../utils/formatters.js';

function MetricCard({ label, value, description, icon: Icon }) {
  return (
    <article className="min-w-0 rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-2 text-sm font-medium text-slate-600">
        {label}
        <Icon size={19} aria-hidden="true" className="shrink-0 text-slate-500" />
      </div>
      <p className="mt-3 break-words text-2xl font-semibold tabular-nums tracking-tight sm:text-3xl">{value}</p>
      <p className="mt-2 text-xs text-slate-600">{description}</p>
    </article>
  );
}

export default function MetricCards({ summary, expectedRecords }) {
  return (
    <section aria-label="Key metrics">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Key metrics</h2>
        <p className="text-xs text-slate-600">{summary.recordCount} of {expectedRecords} expected service-days</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Total requests" value={formatNumber(summary.requests)} icon={Activity}
          description={summary.missingDays ? 'Partial coverage · missing service-days' : 'Across selected services'} />
        <MetricCard label="Error rate" value={formatPercent(summary.errorRate)} icon={CircleAlert}
          description={formatNumber(summary.errors) + ' recorded errors'} />
        <MetricCard label="Recorded cost" value={formatCurrency(summary.cost)} icon={DollarSign}
          description={summary.missingCosts || summary.missingDays ? 'Incomplete · missing cost or service-days' : 'Operational spend in USD'} />
      </div>
    </section>
  );
}
