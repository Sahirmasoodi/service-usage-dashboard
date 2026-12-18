export default function PanelHeading({ title, description, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        {description && <p className="mt-1 text-xs text-slate-600">{description}</p>}
      </div>
      {children}
    </div>
  );
}
