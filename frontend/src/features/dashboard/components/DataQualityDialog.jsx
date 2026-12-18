import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function DataQualityDialog({ issues, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog ref={dialogRef} onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === dialogRef.current) onClose(); }}
      aria-labelledby="quality-heading"
      className="m-auto max-h-[85vh] w-[calc(100%_-_2rem)] max-w-xl overflow-auto rounded-lg bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/50">
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 p-5">
        <div>
          <h2 id="quality-heading" className="text-lg font-semibold">Data quality notes</h2>
          <p className="mt-1 text-sm text-slate-600">Dataset-wide cleaning decisions</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="rounded-md p-1 text-slate-600 hover:bg-slate-100">
          <X size={22} />
        </button>
      </div>
      <div className="divide-y divide-slate-100">
        {issues?.map((issue, index) => (
          <div key={index} className="px-5 py-4">
            <p className="font-medium">{issue.date || 'Unknown date'} · {issue.service || 'Unknown service'}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{issue.detail}</p>
          </div>
        ))}
        {!issues && <p className="p-5 text-slate-600">Dataset metadata is unavailable.</p>}
        {issues?.length === 0 && <p className="p-5 text-slate-600">No issues identified in source records.</p>}
      </div>
      {issues && <p className="m-5 rounded-md bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
        Missing service-days are not filled with zeros. The October 19 web-gateway record is absent after resolving the conflict. Totals reflect available records only.
      </p>}
    </dialog>
  );
}
