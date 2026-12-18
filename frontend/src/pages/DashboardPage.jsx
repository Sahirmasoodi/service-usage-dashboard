import { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import StatusMessage from '../components/ui/StatusMessage.jsx';
import DashboardHeader from '../features/dashboard/components/DashboardHeader.jsx';
import DashboardFilters from '../features/dashboard/components/DashboardFilters.jsx';
import MetricCards from '../features/dashboard/components/MetricCards.jsx';
import TrendInsight from '../features/dashboard/components/TrendInsight.jsx';
import PerformanceChart from '../features/dashboard/components/PerformanceChart.jsx';
import ServiceTable from '../features/dashboard/components/ServiceTable.jsx';
import DataQualityDialog from '../features/dashboard/components/DataQualityDialog.jsx';
import useDashboard from '../features/dashboard/hooks/useDashboard.js';

export default function DashboardPage() {
  const [qualityOpen, setQualityOpen] = useState(false);
  const [chartMetric, setChartMetric] = useState('requests');
  const {
    metadata, filters, data, error, loading,
    updateFilter, resetFilters, selectService, retry,
  } = useDashboard();

  function handleSelectService(service) {
    selectService(service);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <>
      <DashboardLayout onShowQuality={() => setQualityOpen(true)}>
        <DashboardHeader metadata={metadata} />
        {metadata && <DashboardFilters metadata={metadata} filters={filters} onUpdate={updateFilter} onReset={resetFilters} />}
        {error || loading || !data?.summary.recordCount ? (
          <StatusMessage error={error} loading={loading} onRetry={retry} onReset={resetFilters} />
        ) : (
          <>
            <MetricCards summary={data.summary} expectedRecords={data.expectedRecords} />
            <TrendInsight insights={data.insights} services={data.services} />
            <PerformanceChart daily={data.daily} metric={chartMetric} onMetricChange={setChartMetric} />
            <ServiceTable services={data.services} onSelect={handleSelectService} />
            <button type="button" onClick={() => setQualityOpen(true)} className="text-sm font-medium text-blue-700 hover:underline">
              View data quality notes ({metadata.qualityIssues.length} issues)
            </button>
          </>
        )}
      </DashboardLayout>
      {qualityOpen && <DataQualityDialog issues={metadata?.qualityIssues} onClose={() => setQualityOpen(false)} />}
    </>
  );
}
