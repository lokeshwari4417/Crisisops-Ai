import React, { useState } from 'react';
import { Info, ShieldAlert, Trash2, Database } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import ConfirmModal from '../components/common/ConfirmModal';
import { useNotify } from '../components/common/NotificationContext';
import { clearAllAppData, getStorageStats } from '../utils/storage';

export default function About() {
  const notify = useNotify();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const stats = getStorageStats();

  const handleClearAll = () => {
    clearAllAppData();
    setConfirmOpen(false);
    notify('All LocalStorage data cleared. Reloading defaults...', 'info');
    setTimeout(() => window.location.reload(), 800);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="About & Methodology"
        description="System architecture, simulation assumptions, and LocalStorage data management."
        breadcrumbs={[{ label: 'About & Methodology' }]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 sm:p-7 shadow-xs space-y-4">
          <h2 className="text-xl font-bold text-[#26352E] flex items-center gap-2">
            <Info className="w-5 h-5 text-[#174D3A]" />
            Simulation Methodology
          </h2>
          <p className="text-base text-[#69766D] leading-relaxed">
            <strong>CrisisOps AI</strong> is an educational disaster preparedness and emergency
            response simulation platform. All risk scores, resource allocations, and evacuation
            routes are computed deterministically in the browser using documented mathematical and
            rule-based models—not trained machine-learning models or live government telemetry.
          </p>
          <ul className="text-sm text-[#26352E] space-y-2 list-disc pl-5 pt-1">
            <li>
              <strong>Flood Model:</strong> Weighted linear scoring across rainfall intensity (25%),
              river level (22%), drainage (18%), elevation (15%), density (10%), and duration (10%).
            </li>
            <li>
              <strong>Earthquake Model:</strong> Simplified magnitude scaling, distance attenuation,
              soil amplification, and building vulnerability weighting.
            </li>
            <li>
              <strong>Resource Allocation:</strong> Deterministic priority-first distribution
              preventing negative stock.
            </li>
            <li>
              <strong>Evacuation Planner:</strong> Offline Dijkstra shortest-path graph algorithm
              on a fictional town grid.
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 sm:p-7 shadow-xs space-y-4">
          <h2 className="text-xl font-bold text-[#26352E] flex items-center gap-2">
            <Database className="w-5 h-5 text-[#287A59]" />
            LocalStorage Data Management
          </h2>
          <p className="text-base text-[#69766D] leading-relaxed">
            All scenarios, resource inventories, checklists, and emergency kit progress are stored
            locally in your browser&apos;s <code>localStorage</code>. Data belongs to this browser
            and device and does not synchronize across devices.
          </p>
          <div className="p-4 rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD] text-sm flex justify-between">
            <span className="text-[#69766D]">Storage Version: {stats.version}</span>
            <span className="font-bold text-[#26352E]">Used: {stats.totalKB} KB</span>
          </div>
          <button
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#C74747] hover:bg-red-700 text-white text-[15px] font-bold transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Reset All Application Data
          </button>
        </div>
      </div>

      <div className="bg-[#F5DCC7]/60 border border-[#E9A08B] rounded-2xl p-5 flex items-start gap-3 text-sm text-[#26352E]">
        <ShieldAlert className="w-5 h-5 text-[#9A4228] shrink-0 mt-0.5" />
        <div>
          <strong>Educational Disclaimer:</strong> Thresholds (0–24 Low, 25–49 Moderate, 50–74 High,
          75–100 Critical) and fictional map routes are illustrative design choices for academic
          demonstration. Always follow official emergency management authorities in real life.
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmOpen}
        title="Reset All Application Data"
        message="This will clear all saved scenarios, custom resources, checklists, and kit progress from LocalStorage and restore demonstration defaults."
        confirmLabel="Reset Everything"
        onConfirm={handleClearAll}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
