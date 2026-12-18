import { Search } from 'lucide-react';
import Panel from '../../../components/ui/Panel.jsx';

const labelClass = 'flex min-w-0 flex-col gap-1.5 text-xs font-medium text-slate-700';
const fieldClass = 'h-10 w-full min-w-0 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900';

export default function DashboardFilters({ metadata, filters, onUpdate, onReset }) {
  return (
    <Panel className="p-4">
      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]">
        <label className={labelClass}>
          Service
          <select aria-label="Service" className={fieldClass} value={filters.service} onChange={event => onUpdate('service', event.target.value)}>
            <option value="all">All services</option>
            {metadata.services.map(service => <option key={service} value={service}>{service}</option>)}
          </select>
        </label>
        {['startDate', 'endDate'].map(key => (
          <label className={labelClass} key={key}>
            {key === 'startDate' ? 'From' : 'To'}
            <input
              className={fieldClass}
              type="date"
              min={metadata.startDate}
              max={metadata.endDate}
              value={filters[key]}
              onChange={event => event.target.value && onUpdate(key, event.target.value)}
            />
          </label>
        ))}
        <label className={labelClass}>
          Search
          <span className="relative">
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-3 text-slate-500" />
            <input
              className={fieldClass + ' pl-9'}
              type="search"
              placeholder="Service name"
              value={filters.search}
              onChange={event => onUpdate('search', event.target.value)}
            />
          </span>
        </label>
        <button type="button" onClick={onReset} className="h-10 rounded-md border border-slate-300 px-4 font-medium hover:bg-slate-50">Reset</button>
      </div>
    </Panel>
  );
}
