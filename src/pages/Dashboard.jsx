import React from 'react';
import { Link } from 'react-router-dom';
import { Doughnut, Line } from 'react-chartjs-2';
import {
  Waves,
  Activity,
  PackageCheck,
  MapPin,
  FileText,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import { format } from 'date-fns';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../utils/storage';
import { SAMPLE_SCENARIOS } from '../data/sampleScenarios';
import { DEFAULT_RESOURCES } from '../data/resourceData';
import { CHECKLIST_CATEGORIES } from '../data/checklistData';
import RiskBadge from '../components/common/RiskBadge';
import '../components/charts/chartSetup';

export default function Dashboard() {
  const [scenarios] = useLocalStorage(STORAGE_KEYS.SCENARIOS, SAMPLE_SCENARIOS);
  const [resources] = useLocalStorage(STORAGE_KEYS.RESOURCES, DEFAULT_RESOURCES);
  const [checklistProgress] = useLocalStorage(STORAGE_KEYS.CHECKLIST, {});
  const [reportsLog] = useLocalStorage(STORAGE_KEYS.REPORTS_LOG, []);

  const totalSimulations = scenarios.length;
  const highRiskCount = scenarios.filter((s) => {
    const score = s.type === 'flood' ? s.results?.riskScore : s.results?.impactScore;
    return (score || 0) >= 50;
  }).length;

  const totalResourceUnits = resources.reduce((sum, r) => sum + (Number(r.quantity) || 0), 0);

  const totalTasks = CHECKLIST_CATEGORIES.reduce((sum, c) => sum + c.tasks.length, 0);
  const completedTasks = Object.values(checklistProgress).filter(Boolean).length;
  const checklistPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const dist = { Low: 0, Moderate: 0, High: 0, Critical: 0 };
  scenarios.forEach((s) => {
    const score = s.type === 'flood' ? s.results?.riskScore : s.results?.impactScore;
    if (score >= 75) dist.Critical += 1;
    else if (score >= 50) dist.High += 1;
    else if (score >= 25) dist.Moderate += 1;
    else dist.Low += 1;
  });

  const doughnutData = {
    labels: ['Low', 'Moderate', 'High', 'Critical'],
    datasets: [
      {
        data: [dist.Low, dist.Moderate, dist.High, dist.Critical],
        backgroundColor: ['#287A59', '#EFCB79', '#E9A08B', '#C74747'],
        borderWidth: 0,
      },
    ],
  };

  const sortedForTrend = [...scenarios]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .slice(-8);

  const lineData = {
    labels: sortedForTrend.map((s) => s.name.replace(/^Demo:\s*/, '').slice(0, 16)),
    datasets: [
      {
        label: 'Risk / Impact Score',
        data: sortedForTrend.map((s) =>
          s.type === 'flood' ? s.results?.riskScore : s.results?.impactScore
        ),
        borderColor: '#174D3A',
        backgroundColor: 'rgba(23, 77, 58, 0.1)',
        fill: true,
        tension: 0.35,
        pointRadius: 5,
        pointBackgroundColor: '#287A59',
      },
    ],
  };

  const recentScenarios = [...scenarios]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Editorial Hero Banner */}
      <div className="bg-white rounded-3xl border border-[#E8E5DD] p-7 sm:p-8 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAF3E9] text-[#174D3A] text-xs font-bold tracking-wide mb-3">
            <span>CRISISOPS AI • EMERGENCY INTELLIGENCE</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#26352E] tracking-tight leading-tight">
            Prepare. Simulate. Respond.
          </h1>
          <p className="mt-2 text-base text-[#69766D] max-w-2xl leading-relaxed">
            Educational disaster preparedness, rule-based risk simulation, and emergency resource
            planning platform. All simulations run deterministically in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/flood-simulator"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#174D3A] hover:bg-[#287A59] text-white text-[15px] font-bold transition-all active:scale-98 shadow-xs"
          >
            <Waves className="w-5 h-5" />
            Flood Simulator
          </Link>
          <Link
            to="/earthquake-simulator"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#F1EEE6] hover:bg-[#E8E5DD] text-[#26352E] text-[15px] font-bold transition-all active:scale-98"
          >
            <Activity className="w-5 h-5 text-[#174D3A]" />
            Earthquake Simulator
          </Link>
        </div>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#69766D]">
              Total Simulations
            </span>
            <div className="p-2.5 rounded-2xl bg-[#EAF3E9] text-[#174D3A]">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 text-4xl font-extrabold text-[#26352E] font-display">
            {totalSimulations}
          </div>
          <div className="mt-1.5 text-sm text-[#69766D]">Saved in LocalStorage</div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#69766D]">
              High / Critical Risk
            </span>
            <div className="p-2.5 rounded-2xl bg-[#F5DCC7] text-[#9A4228]">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 text-4xl font-extrabold text-[#26352E] font-display">
            {highRiskCount}
          </div>
          <div className="mt-1.5 text-sm text-[#69766D]">Scenarios with score &ge; 50</div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#69766D]">
              Resources Available
            </span>
            <div className="p-2.5 rounded-2xl bg-[#DCEBDD] text-[#174D3A]">
              <PackageCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 text-4xl font-extrabold text-[#26352E] font-display">
            {totalResourceUnits.toLocaleString()}
          </div>
          <div className="mt-1.5 text-sm text-[#69766D]">Across {resources.length} categories</div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#69766D]">
              Checklist Completion
            </span>
            <div className="p-2.5 rounded-2xl bg-[#EAF3E9] text-[#287A59]">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 text-4xl font-extrabold text-[#26352E] font-display">
            {checklistPct}%
          </div>
          <div className="mt-1.5 text-sm text-[#69766D]">
            {completedTasks} of {totalTasks} tasks completed
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
          <h2 className="text-xl font-bold text-[#26352E] mb-4">Risk Category Distribution</h2>
          {totalSimulations > 0 ? (
            <div className="h-60 flex items-center justify-center">
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'bottom' } },
                }}
              />
            </div>
          ) : (
            <div className="h-60 flex items-center justify-center text-base text-[#69766D]">
              No simulations saved yet.
            </div>
          )}
        </div>

        <div className="lg:col-span-2 bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
          <h2 className="text-xl font-bold text-[#26352E] mb-4">
            Risk Trend Across Saved Simulations
          </h2>
          {sortedForTrend.length > 0 ? (
            <div className="h-60">
              <Line
                data={lineData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: { y: { min: 0, max: 100 } },
                  plugins: { legend: { display: false } },
                }}
              />
            </div>
          ) : (
            <div className="h-60 flex items-center justify-center text-base text-[#69766D]">
              Run a simulation to see trend data.
            </div>
          )}
        </div>
      </div>

      {/* Resource Overview + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-[#26352E]">Emergency Resource Inventory</h2>
            <Link
              to="/resource-allocation"
              className="inline-flex items-center gap-1 text-sm font-bold text-[#174D3A] hover:text-[#287A59]"
            >
              Manage <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="divide-y divide-[#E8E5DD]/70">
            {resources.slice(0, 5).map((r) => (
              <div key={r.key} className="py-3 flex items-center justify-between text-base">
                <span className="font-medium text-[#26352E]">{r.name}</span>
                <span className="font-bold text-[#174D3A]">
                  {Number(r.quantity).toLocaleString()} {r.unit}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-[#26352E]">Recent Simulations &amp; Reports</h2>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-sm font-bold text-[#174D3A] hover:text-[#287A59]"
            >
              View All <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          {recentScenarios.length > 0 ? (
            <div className="space-y-3">
              {recentScenarios.map((s) => {
                const score = s.type === 'flood' ? s.results?.riskScore : s.results?.impactScore;
                return (
                  <div
                    key={s.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD]"
                  >
                    <div className="min-w-0">
                      <div className="text-base font-bold text-[#26352E] truncate">{s.name}</div>
                      <div className="flex items-center gap-2 text-xs text-[#69766D] mt-0.5">
                        <span className="capitalize font-medium">{s.type}</span>
                        <span>&bull;</span>
                        <Clock className="w-3.5 h-3.5" />
                        <span>{format(new Date(s.createdAt), 'MMM d, yyyy')}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="text-base font-extrabold text-[#26352E]">{score}/100</span>
                      <RiskBadge score={score} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-base text-[#69766D] py-8 text-center">No recent scenarios.</div>
          )}
          {reportsLog.length > 0 && (
            <div className="mt-4 pt-3 border-t border-[#E8E5DD] text-sm text-[#69766D]">
              Last PDF report:{' '}
              <span className="font-bold text-[#26352E]">{reportsLog[0].scenarioName}</span>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
        <h2 className="text-xl font-bold text-[#26352E] mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <Link
            to="/flood-simulator"
            className="flex items-center gap-3 p-4 rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD] hover:border-[#174D3A] hover:bg-[#EAF3E9]/60 transition-all text-[15px] font-bold text-[#26352E]"
          >
            <Waves className="w-5 h-5 text-[#174D3A]" />
            <span>New Flood Sim</span>
          </Link>
          <Link
            to="/earthquake-simulator"
            className="flex items-center gap-3 p-4 rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD] hover:border-[#174D3A] hover:bg-[#EAF3E9]/60 transition-all text-[15px] font-bold text-[#26352E]"
          >
            <Activity className="w-5 h-5 text-[#287A59]" />
            <span>New Quake Sim</span>
          </Link>
          <Link
            to="/resource-allocation"
            className="flex items-center gap-3 p-4 rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD] hover:border-[#174D3A] hover:bg-[#EAF3E9]/60 transition-all text-[15px] font-bold text-[#26352E]"
          >
            <PackageCheck className="w-5 h-5 text-[#174D3A]" />
            <span>Allocate Resources</span>
          </Link>
          <Link
            to="/evacuation-planner"
            className="flex items-center gap-3 p-4 rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD] hover:border-[#174D3A] hover:bg-[#EAF3E9]/60 transition-all text-[15px] font-bold text-[#26352E]"
          >
            <MapPin className="w-5 h-5 text-[#9A4228]" />
            <span>Plan Evacuation</span>
          </Link>
          <Link
            to="/reports"
            className="flex items-center gap-3 p-4 rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD] hover:border-[#174D3A] hover:bg-[#EAF3E9]/60 transition-all text-[15px] font-bold text-[#26352E]"
          >
            <FileText className="w-5 h-5 text-[#287A59]" />
            <span>Generate Report</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
