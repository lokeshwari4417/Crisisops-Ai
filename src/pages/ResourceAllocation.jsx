import React, { useState, useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import { PackageCheck, Plus, Trash2, RotateCcw, Zap } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { useNotify } from '../components/common/NotificationContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS, generateId } from '../utils/storage';
import { DEFAULT_RESOURCES, DEFAULT_ZONES } from '../data/resourceData';
import { allocateResourcesAuto } from '../engine/resourceAllocation';
import '../components/charts/chartSetup';

export default function ResourceAllocation() {
  const notify = useNotify();
  const [resources, setResources, resetResources] = useLocalStorage(
    STORAGE_KEYS.RESOURCES,
    DEFAULT_RESOURCES
  );
  const [zones, setZones, resetZones] = useLocalStorage(STORAGE_KEYS.ZONES, DEFAULT_ZONES);

  const [newZoneName, setNewZoneName] = useState('');
  const [newZonePop, setNewZonePop] = useState(5000);
  const [newZonePriority, setNewZonePriority] = useState('High');
  const [newZoneSeverity, setNewZoneSeverity] = useState(65);

  const allocationResult = useMemo(
    () => allocateResourcesAuto(resources, zones),
    [resources, zones]
  );

  const updateResourceQty = (key, val) => {
    const qty = Math.max(0, Number(val) || 0);
    setResources((prev) => prev.map((r) => (r.key === key ? { ...r, quantity: qty } : r)));
  };

  const handleAddZone = (e) => {
    e.preventDefault();
    if (!newZoneName.trim()) {
      notify('Zone name is required.', 'error');
      return;
    }
    const zone = {
      id: generateId('zone'),
      name: newZoneName.trim(),
      population: Math.max(100, Number(newZonePop) || 1000),
      priority: newZonePriority,
      severity: Math.min(100, Math.max(0, Number(newZoneSeverity) || 50)),
    };
    setZones((prev) => [...prev, zone]);
    setNewZoneName('');
    notify(`Added zone "${zone.name}".`);
  };

  const removeZone = (id) => {
    setZones((prev) => prev.filter((z) => z.id !== id));
    notify('Zone removed.', 'info');
  };

  const handleReset = () => {
    resetResources();
    resetZones();
    notify('Resources and zones reset to defaults.', 'info');
  };

  const chartData = {
    labels: allocationResult.summary.map((s) => s.name),
    datasets: [
      {
        label: 'Allocated',
        data: allocationResult.summary.map((s) => s.allocated),
        backgroundColor: '#287A59',
        borderRadius: 6,
      },
      {
        label: 'Shortage',
        data: allocationResult.summary.map((s) => s.shortage),
        backgroundColor: '#C74747',
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Resource Allocation Center"
        description="Deterministic priority-based emergency resource distribution without negative stock."
        breadcrumbs={[{ label: 'Resource Allocation' }]}
        actions={
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-[#E8E5DD] hover:bg-[#F1EEE6] text-sm font-bold text-[#26352E] transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Defaults
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E8E5DD]">
            <PackageCheck className="w-5 h-5 text-[#174D3A]" />
            <h2 className="text-xl font-bold text-[#26352E]">Available Inventory</h2>
          </div>

          <div className="space-y-3.5">
            {resources.map((r) => (
              <div key={r.key} className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-base font-bold text-[#26352E]">{r.name}</div>
                  <div className="text-xs text-[#69766D]">{r.unit}</div>
                </div>
                <input
                  type="number"
                  min="0"
                  value={r.quantity}
                  onChange={(e) => updateResourceQty(r.key, e.target.value)}
                  className="w-28 px-3.5 py-2 text-base font-bold text-right rounded-2xl border border-[#E8E5DD] focus:outline-none focus:border-[#174D3A]"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8E5DD]">
            <h2 className="text-xl font-bold text-[#26352E]">Affected Zones ({zones.length})</h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#174D3A] bg-[#EAF3E9] px-3 py-1.5 rounded-full">
              <Zap className="w-3.5 h-3.5" /> Auto-Allocated by Priority &amp; Severity
            </span>
          </div>

          <form onSubmit={handleAddZone} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <input
              type="text"
              placeholder="Zone name..."
              value={newZoneName}
              onChange={(e) => setNewZoneName(e.target.value)}
              className="sm:col-span-2 px-4 py-2.5 text-base rounded-2xl border border-[#E8E5DD]"
            />
            <input
              type="number"
              min="100"
              placeholder="Population"
              value={newZonePop}
              onChange={(e) => setNewZonePop(e.target.value)}
              className="px-4 py-2.5 text-base rounded-2xl border border-[#E8E5DD]"
            />
            <select
              value={newZonePriority}
              onChange={(e) => setNewZonePriority(e.target.value)}
              className="px-3.5 py-2.5 text-base rounded-2xl border border-[#E8E5DD] bg-white"
            >
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Moderate">Moderate</option>
              <option value="Low">Low</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#174D3A] hover:bg-[#287A59] text-white text-[15px] font-bold transition-colors"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-base text-left">
              <thead>
                <tr className="border-b border-[#E8E5DD] text-xs uppercase text-[#69766D]">
                  <th className="py-3 pr-3">Zone</th>
                  <th className="py-3 px-3">Population</th>
                  <th className="py-3 px-3">Priority</th>
                  <th className="py-3 px-3">Severity</th>
                  <th className="py-3 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E5DD]/60">
                {zones.map((z) => (
                  <tr key={z.id} className="hover:bg-[#F8F5EF]/60">
                    <td className="py-3 pr-3 font-bold text-[#26352E]">{z.name}</td>
                    <td className="py-3 px-3">{Number(z.population).toLocaleString()}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          z.priority === 'Critical'
                            ? 'bg-red-50 text-[#C74747]'
                            : z.priority === 'High'
                            ? 'bg-[#F5DCC7] text-[#9A4228]'
                            : 'bg-[#EAF3E9] text-[#174D3A]'
                        }`}
                      >
                        {z.priority}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold">{z.severity}/100</td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        onClick={() => removeZone(z.id)}
                        className="text-[#69766D] hover:text-[#C74747] p-1.5 rounded-xl hover:bg-red-50 transition-colors"
                        aria-label="Remove zone"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs overflow-x-auto">
          <h2 className="text-xl font-bold text-[#26352E] mb-4">Allocation &amp; Shortage Summary</h2>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-[#E8E5DD] text-xs uppercase text-[#69766D]">
                <th className="py-2.5 pr-3">Resource</th>
                <th className="py-2.5 px-2 text-right">Stock</th>
                <th className="py-2.5 px-2 text-right">Demand</th>
                <th className="py-2.5 px-2 text-right">Allocated</th>
                <th className="py-2.5 px-2 text-right">Remaining</th>
                <th className="py-2.5 px-2 text-right">Shortage</th>
                <th className="py-2.5 pl-2 text-right">Fulfilled</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E5DD]/60">
              {allocationResult.summary.map((row) => (
                <tr key={row.key}>
                  <td className="py-3 pr-3 font-bold text-[#26352E]">{row.name}</td>
                  <td className="py-3 px-2 text-right">{row.initial.toLocaleString()}</td>
                  <td className="py-3 px-2 text-right">{row.demand.toLocaleString()}</td>
                  <td className="py-3 px-2 text-right font-bold text-[#287A59]">
                    {row.allocated.toLocaleString()}
                  </td>
                  <td className="py-3 px-2 text-right">{row.remaining.toLocaleString()}</td>
                  <td
                    className={`py-3 px-2 text-right font-bold ${
                      row.shortage > 0 ? 'text-[#C74747]' : 'text-[#287A59]'
                    }`}
                  >
                    {row.shortage.toLocaleString()}
                  </td>
                  <td className="py-3 pl-2 text-right font-extrabold">{row.fulfillmentPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
          <h2 className="text-xl font-bold text-[#26352E] mb-4">Allocated vs Shortage</h2>
          <div className="h-64">
            <Bar
              data={chartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
