import React, { useState } from 'react';
import { FileText, Download, Printer } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import RiskBadge from '../components/common/RiskBadge';
import { useNotify } from '../components/common/NotificationContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../utils/storage';
import { SAMPLE_SCENARIOS } from '../data/sampleScenarios';
import { DEFAULT_RESOURCES, DEFAULT_ZONES } from '../data/resourceData';
import { CHECKLIST_CATEGORIES } from '../data/checklistData';
import { allocateResourcesAuto } from '../engine/resourceAllocation';
import { generateScenarioPDF } from '../utils/pdfGenerator';

export default function Reports() {
  const notify = useNotify();
  const [scenarios] = useLocalStorage(STORAGE_KEYS.SCENARIOS, SAMPLE_SCENARIOS);
  const [resources] = useLocalStorage(STORAGE_KEYS.RESOURCES, DEFAULT_RESOURCES);
  const [zones] = useLocalStorage(STORAGE_KEYS.ZONES, DEFAULT_ZONES);
  const [checklistProgress] = useLocalStorage(STORAGE_KEYS.CHECKLIST, {});
  const [reportsLog, setReportsLog] = useLocalStorage(STORAGE_KEYS.REPORTS_LOG, []);

  const [selectedId, setSelectedId] = useState(scenarios[0]?.id || '');
  const selected = scenarios.find((s) => s.id === selectedId) || scenarios[0];

  const totalTasks = CHECKLIST_CATEGORIES.reduce((s, c) => s + c.tasks.length, 0);
  const completedTasks = Object.values(checklistProgress).filter(Boolean).length;
  const checklistStats = {
    total: totalTasks,
    completed: completedTasks,
    pct: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
  };

  const handleDownloadPDF = () => {
    if (!selected) {
      notify('No scenario available to generate a report.', 'error');
      return;
    }
    const allocationSummary = allocateResourcesAuto(resources, zones).summary;
    generateScenarioPDF({ scenario: selected, allocationSummary, checklistStats });
    setReportsLog((prev) => [
      { id: Date.now(), scenarioName: selected.name, date: new Date().toISOString() },
      ...prev.slice(0, 9),
    ]);
    notify(`Downloaded PDF report for "${selected.name}".`);
  };

  if (scenarios.length === 0) {
    return (
      <div className="space-y-8">
        <PageHeader
          title="Reports Center"
          description="Generate downloadable PDF emergency simulation reports."
          breadcrumbs={[{ label: 'Reports Center' }]}
        />
        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-12 text-center text-base text-[#69766D]">
          No saved scenarios found. Run and save a simulation first to generate a report.
        </div>
      </div>
    );
  }

  const score =
    (selected.type === 'flood' ? selected.results?.riskScore : selected.results?.impactScore) || 0;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Reports Center"
        description="Export structured PDF simulation reports with resource & checklist summaries."
        breadcrumbs={[{ label: 'Reports Center' }]}
        actions={
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-[#E8E5DD] text-sm font-bold text-[#26352E]"
          >
            <Printer className="w-4 h-4" /> Print View
          </button>
        }
      />

      <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex-1">
            <label className="block text-sm font-bold text-[#69766D] mb-1.5">
              Select Saved Scenario
            </label>
            <select
              value={selected?.id || ''}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full px-4 py-3 text-base rounded-2xl border border-[#E8E5DD] bg-white font-semibold"
            >
              {scenarios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.type.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={handleDownloadPDF}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#174D3A] hover:bg-[#287A59] text-white text-[15px] font-bold transition-all active:scale-98"
          >
            <Download className="w-4 h-4" />
            Download PDF Report
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-base font-bold text-[#26352E]">
              <FileText className="w-5 h-5 text-[#174D3A]" />
              <span>Report Preview: {selected.name}</span>
            </div>
            <RiskBadge score={score} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div>
              <span className="text-[#69766D]">Type:</span>{' '}
              <strong className="capitalize">{selected.type}</strong>
            </div>
            <div>
              <span className="text-[#69766D]">Score:</span> <strong>{score}/100</strong>
            </div>
            <div>
              <span className="text-[#69766D]">Checklist:</span>{' '}
              <strong>{checklistStats.pct}%</strong>
            </div>
            <div>
              <span className="text-[#69766D]">PDF Engine:</span> <strong>jsPDF + AutoTable</strong>
            </div>
          </div>
        </div>
      </div>

      {reportsLog.length > 0 && (
        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
          <h3 className="text-lg font-bold text-[#26352E] mb-3">Recent Downloads</h3>
          <div className="divide-y divide-[#E8E5DD]/60 text-sm">
            {reportsLog.map((r) => (
              <div key={r.id} className="py-2.5 flex justify-between">
                <span className="font-semibold text-[#26352E]">{r.scenarioName}</span>
                <span className="text-[#69766D]">{new Date(r.date).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
