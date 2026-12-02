import React from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { BarChart3, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../utils/storage';
import { SAMPLE_SCENARIOS } from '../data/sampleScenarios';
import { DEFAULT_RESOURCES, DEFAULT_ZONES } from '../data/resourceData';
import { allocateResourcesAuto } from '../engine/resourceAllocation';
import '../components/charts/chartSetup';

export default function Analytics() {
  const [scenarios] = useLocalStorage(STORAGE_KEYS.SCENARIOS, SAMPLE_SCENARIOS);
  const [resources] = useLocalStorage(STORAGE_KEYS.RESOURCES, DEFAULT_RESOURCES);
  const [zones] = useLocalStorage(STORAGE_KEYS.ZONES, DEFAULT_ZONES);

  const getScore = (s) => (s.type === 'flood' ? s.results?.riskScore : s.results?.impactScore) || 0;

  if (scenarios.length === 0) {
    return (
      <div className="space-y-8">
        <PageHeader
          title="Risk Analytics"
          description="Dynamic analytics computed from your saved simulations."
          breadcrumbs={[{ label: 'Risk Analytics' }]}
        />
        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-12 text-center">
          <BarChart3 className="w-12 h-12 text-[#69766D]/40 mx-auto mb-3" />
          <h3 className="text-xl font-bold text-[#26352E]">No Simulation Data Available</h3>
          <p className="text-base text-[#69766D] mt-1">
            Run and save a Flood or Earthquake simulation to view analytics.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              to="/flood-simulator"
              className="px-5 py-2.5 rounded-2xl bg-[#174D3A] text-white text-sm font-bold"
            >
              Flood Simulator
            </Link>
            <Link
              to="/earthquake-simulator"
              className="px-5 py-2.5 rounded-2xl bg-[#F1EEE6] text-[#26352E] text-sm font-bold"
            >
              Earthquake Simulator
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const scores = scenarios.map(getScore);
  const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const highest = scenarios.reduce((a, b) => (getScore(a) >= getScore(b) ? a : b));
  const lowest = scenarios.reduce((a, b) => (getScore(a) <= getScore(b) ? a : b));

  const floodSims = scenarios.filter((s) => s.type === 'flood');
  const eqSims = scenarios.filter((s) => s.type === 'earthquake');
  const avgFlood = floodSims.length
    ? Math.round(floodSims.reduce((a, s) => a + getScore(s), 0) / floodSims.length)
    : 0;
  const avgEq = eqSims.length
    ? Math.round(eqSims.reduce((a, s) => a + getScore(s), 0) / eqSims.length)
    : 0;

  const allocSummary = allocateResourcesAuto(resources, zones).summary;

  const typeCompData = {
    labels: ['Flood Simulations', 'Earthquake Simulations'],
    datasets: [
      {
        label: 'Average Risk / Impact Score',
        data: [avgFlood, avgEq],
        backgroundColor: ['#174D3A', '#E9A08B'],
        borderRadius: 8,
      },
    ],
  };

  const catCounts = { Low: 0, Moderate: 0, High: 0, Critical: 0 };
  scores.forEach((sc) => {
    if (sc >= 75) catCounts.Critical += 1;
    else if (sc >= 50) catCounts.High += 1;
    else if (sc >= 25) catCounts.Moderate += 1;
    else catCounts.Low += 1;
  });

  const catData = {
    labels: ['Low', 'Moderate', 'High', 'Critical'],
    datasets: [
      {
        data: [catCounts.Low, catCounts.Moderate, catCounts.High, catCounts.Critical],
        backgroundColor: ['#287A59', '#EFCB79', '#E9A08B', '#C74747'],
        borderWidth: 0,
      },
    ],
  };

  const shortageChartData = {
    labels: allocSummary.map((r) => r.name),
    datasets: [
      {
        label: 'Fulfillment %',
        data: allocSummary.map((r) => r.fulfillmentPct),
        backgroundColor: '#287A59',
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Risk Analytics"
        description="Aggregated insights across saved flood, earthquake, and resource allocation data."
        breadcrumbs={[{ label: 'Risk Analytics' }]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
          <div className="text-xs font-bold uppercase text-[#69766D]">Total Scenarios</div>
          <div className="mt-2 text-4xl font-extrabold text-[#26352E] font-display">
            {scenarios.length}
          </div>
        </div>
        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
          <div className="text-xs font-bold uppercase text-[#69766D] flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-[#174D3A]" /> Average Risk Score
          </div>
          <div className="mt-2 text-4xl font-extrabold text-[#174D3A] font-display">
            {avgScore}/100
          </div>
        </div>
        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
          <div className="text-xs font-bold uppercase text-[#69766D] flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-[#C74747]" /> Highest Risk
          </div>
          <div className="mt-2 text-3xl font-extrabold text-[#C74747] font-display">
            {getScore(highest)}/100
          </div>
          <div className="text-xs text-[#69766D] truncate mt-1">{highest.name}</div>
        </div>
        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
          <div className="text-xs font-bold uppercase text-[#69766D] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#287A59]" /> Lowest Risk
          </div>
          <div className="mt-2 text-3xl font-extrabold text-[#287A59] font-display">
            {getScore(lowest)}/100
          </div>
          <div className="text-xs text-[#69766D] truncate mt-1">{lowest.name}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
          <h2 className="text-xl font-bold text-[#26352E] mb-4">Risk Category Distribution</h2>
          <div className="h-60">
            <Doughnut
              data={catData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } },
              }}
            />
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
          <h2 className="text-xl font-bold text-[#26352E] mb-4">Flood vs Earthquake Avg Score</h2>
          <div className="h-60">
            <Bar
              data={typeCompData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { min: 0, max: 100 } },
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
          <h2 className="text-xl font-bold text-[#26352E] mb-4">Resource Fulfillment (%)</h2>
          <div className="h-60">
            <Bar
              data={shortageChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { min: 0, max: 100 } },
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
