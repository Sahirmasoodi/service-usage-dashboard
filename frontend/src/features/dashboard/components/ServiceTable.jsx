import { ArrowDown } from 'lucide-react';
import Panel from '../../../components/ui/Panel.jsx';
import PanelHeading from '../../../components/ui/PanelHeading.jsx';
import { formatNumber, formatPercent, formatCurrency, formatChange } from '../../../utils/formatters.js';

function CoverageNote({ children }) {
  return <small className="mt-1 block text-xs text-amber-800">{children}</small>;
}

function ServiceRow({ service, onSelect }) {
  const elevated = service.trend?.change >= 0.1;
  const cell = 'px-4 py-3 align-top tabular-nums';
  const rateClass = elevated ? 'font-semibold text-amber-800' : 'font-medium';
  return (
    <tr className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50">
      <td className={cell}>
        <button type="button" className="font-medium text-blue-700 hover:underline" onClick={() => onSelect(service.service)}>
          {service.service}
        </button>
        {service.missingDays > 0 && <CoverageNote>{service.missingDays} missing day(s)</CoverageNote>}
      </td>
      <td className={cell}>{service.recordCount ? formatNumber(service.requests) : '—'}</td>
      <td className={cell}>{service.recordCount ? formatNumber(service.errors) : '—'}</td>
      <td className={cell}><span className={rateClass}>{formatPercent(service.errorRate)}</span></td>
      <td className={cell}>
        {service.averageDailyP95 == null ? '—' : Math.round(service.averageDailyP95) + ' ms'}
        {service.missingLatency > 0 && <CoverageNote>{service.missingLatency} unavailable</CoverageNote>}
      </td>
      <td className={cell}>
        {formatCurrency(service.cost)}
        {(service.missingCosts > 0 || service.missingDays > 0) && <CoverageNote>Partial</CoverageNote>}
      </td>
      <td className={cell}><span className={rateClass}>{formatChange(service.trend)}</span></td>
    </tr>
  );
}

const columns = ['Service', 'Requests', 'Errors', 'Error rate', 'Avg. daily p95', 'Recorded cost', '7-day change'];

export default function ServiceTable({ services, onSelect }) {
  return (
    <Panel id="performance" className="scroll-mt-4">
      <PanelHeading title="Service performance" description="Ranked by observed error rate, highest first.">
        <span className="text-xs text-slate-600">{services.length} services</span>
      </PanelHeading>
      <div className="overflow-x-auto" tabIndex={0} aria-label="Scrollable service performance table">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="border-y border-slate-200 bg-slate-50 text-xs text-slate-600">
            <tr>
              {columns.map(column => (
                <th key={column} scope="col" className="px-4 py-3 font-semibold">
                  {column}
                  {column === 'Error rate' && <ArrowDown size={12} aria-hidden="true" className="ml-1 inline-block" />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {services.map(service => <ServiceRow key={service.service} service={service} onSelect={onSelect} />)}
          </tbody>
        </table>
      </div>
      <p className="border-t border-slate-200 px-4 py-3 text-xs leading-relaxed text-slate-600">
        p95 = 95th percentile response time. Average of available daily p95 values, not a combined p95.
      </p>
    </Panel>
  );
}
