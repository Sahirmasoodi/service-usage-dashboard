import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Panel from '../../../components/ui/Panel.jsx';
import PanelHeading from '../../../components/ui/PanelHeading.jsx';
import { formatCompact, formatDate, formatNumber, formatPercent } from '../../../utils/formatters.js';

const metrics = [
  { key: 'requests', label: 'Requests' },
  { key: 'errorRate', label: 'Error rate' },
];

export default function PerformanceChart({ daily, metric, onMetricChange }) {
  const isRequests = metric === 'requests';

  return (
    <Panel>
      <PanelHeading title="Daily performance"
        description={'Selected services over time' + (daily.some(day => day.missingServices > 0) ? ' · Some days have partial coverage' : '')}>
        <div className="flex rounded-md bg-slate-100 p-1" role="group" aria-label="Chart metric">
          {metrics.map(option => (
            <button key={option.key} type="button" aria-pressed={metric === option.key}
              onClick={() => onMetricChange(option.key)}
              className={'rounded px-3 py-1.5 text-xs font-medium ' + (metric === option.key ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900')}>
              {option.label}
            </button>
          ))}
        </div>
      </PanelHeading>
      <div className="h-64 min-w-0 px-2 pb-4 sm:px-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={daily} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="4 4" />
            <XAxis dataKey="date" tickFormatter={formatDate} axisLine={false} tickLine={false}
              tick={{ fontSize: 11, fill: '#64748b' }} minTickGap={24} />
            <YAxis width={57} axisLine={false} tickLine={false}
              tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={isRequests ? formatCompact : formatPercent} />
            <Tooltip labelFormatter={formatDate} formatter={value => [
              isRequests ? formatNumber(value) : formatPercent(value),
              isRequests ? 'Requests' : 'Error rate',
            ]} contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12 }} />
            <Area type="linear" dataKey={metric} stroke="#2563eb" strokeWidth={2}
              fill="#dbeafe" fillOpacity={0.7} isAnimationActive={false} connectNulls={false} activeDot={{ r: 4 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}
