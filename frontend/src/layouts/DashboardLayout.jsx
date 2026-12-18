import { Activity, Database } from "lucide-react";

export default function DashboardLayout({ children, onShowQuality }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <a
            href="#overview"
            className="flex items-center gap-2 text-lg font-semibold tracking-tight"
          >
            <span className="grid h-8 w-8 place-items-center rounded-md bg-blue-700 text-white">
              <Activity size={20} aria-hidden="true" />
            </span>
            Service Pulse
          </a>
          <nav
            aria-label="Main navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-slate-600"
          >
            <a className="hover:text-blue-700" href="#overview">
              Overview
            </a>
            <a className="hover:text-blue-700" href="#performance">
              Services
            </a>
            <button
              type="button"
              onClick={onShowQuality}
              className="flex items-center gap-1.5 hover:text-blue-700"
            >
              <Database size={16} aria-hidden="true" /> Data quality
            </button>
          </nav>
        </div>
      </header>
      <main
        id="overview"
        className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
      >
        {children}
      </main>
    </div>
  );
}
