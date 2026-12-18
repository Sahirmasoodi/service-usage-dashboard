export default function Panel({ children, id, className = '' }) {
  return (
    <section id={id} className={'min-w-0 rounded-lg border border-slate-200 bg-white ' + className}>
      {children}
    </section>
  );
}
