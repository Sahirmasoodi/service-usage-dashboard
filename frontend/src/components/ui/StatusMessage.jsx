import { CircleAlert, Search } from 'lucide-react';
import Panel from './Panel.jsx';

export default function StatusMessage({ loading, error, onRetry, onReset }) {
  if (loading && !error) {
    return (
      <Panel className="px-4 py-16 text-center text-slate-600">
        <p role="status">Loading service metrics…</p>
      </Panel>
    );
  }

  const Icon = error ? CircleAlert : Search;
  return (
    <Panel className="flex flex-col items-center gap-3 px-4 py-16 text-center">
      <Icon className="text-slate-500" size={26} aria-hidden="true" />
      <div role={error ? 'alert' : 'status'}>
        <h2 className="text-base font-semibold">{error ? 'Unable to load data' : 'No matching usage records'}</h2>
        <p className="mt-1 text-slate-600">{error || 'Try another service or date range.'}</p>
      </div>
      <button
        type="button"
        className="rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800"
        onClick={error ? onRetry : onReset}
      >
        {error ? 'Try again' : 'Reset filters'}
      </button>
    </Panel>
  );
}
