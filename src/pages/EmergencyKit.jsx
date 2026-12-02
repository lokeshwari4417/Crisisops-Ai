import React, { useMemo } from 'react';
import { BriefcaseMedical, Printer, RotateCcw, CheckCircle2, Circle, Info } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { useNotify } from '../components/common/NotificationContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../utils/storage';

const DEFAULT_KIT_STATE = {
  members: 4,
  days: 3,
  disasterType: 'flood',
  specialNeeds: false,
  prepared: {},
};

export default function EmergencyKit() {
  const notify = useNotify();
  const [kitState, setKitState, resetKit] = useLocalStorage(
    STORAGE_KEYS.EMERGENCY_KIT,
    DEFAULT_KIT_STATE
  );

  const items = useMemo(() => {
    const m = Math.max(1, Number(kitState.members) || 1);
    const d = Math.max(1, Number(kitState.days) || 1);
    const extra = kitState.specialNeeds ? 1 : 0;

    return [
      { id: 'water', name: 'Drinking Water (3L / person / day)', required: m * d * 3, unit: 'Liters' },
      { id: 'food', name: 'Non-Perishable Food Rations', required: m * d * 3, unit: 'Meals' },
      { id: 'first_aid', name: 'First-Aid Supply Kit', required: Math.ceil(m / 4) + extra, unit: 'Kits' },
      { id: 'medicines', name: 'Personal Essential Medicines Reminder', required: m, unit: 'Packs' },
      { id: 'torch', name: 'LED Flashlights / Torches', required: Math.max(2, Math.ceil(m / 2)), unit: 'Units' },
      { id: 'batteries', name: 'Spare Batteries', required: d * 4, unit: 'Cells' },
      { id: 'powerbank', name: 'Charged Power Banks', required: Math.max(1, Math.ceil(m / 2)), unit: 'Units' },
      { id: 'documents', name: 'Waterproof Document Pouches', required: 1, unit: 'Set' },
      { id: 'hygiene', name: 'Hygiene & Sanitation Supplies', required: m * d, unit: 'Packs' },
      { id: 'comms', name: 'Battery/Crank Emergency Radio', required: 1, unit: 'Unit' },
    ];
  }, [kitState.members, kitState.days, kitState.specialNeeds]);

  const togglePrepared = (id) => {
    setKitState((prev) => ({
      ...prev,
      prepared: { ...prev.prepared, [id]: !prev.prepared?.[id] },
    }));
  };

  const preparedCount = items.filter((i) => kitState.prepared?.[i.id]).length;
  const pct = Math.round((preparedCount / items.length) * 100);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Emergency Kit Planner"
        description="Illustrative household supply calculator based on family size and preparation days."
        breadcrumbs={[{ label: 'Emergency Kit Planner' }]}
        actions={
          <>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-[#E8E5DD] text-sm font-bold text-[#26352E]"
            >
              <Printer className="w-4 h-4" /> Print
            </button>
            <button
              onClick={() => {
                resetKit();
                notify('Emergency kit planner reset.', 'info');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-[#E8E5DD] text-sm font-bold text-[#C74747]"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs space-y-5">
          <h2 className="text-xl font-bold text-[#26352E] flex items-center gap-2">
            <BriefcaseMedical className="w-5 h-5 text-[#174D3A]" />
            Household Parameters
          </h2>

          <div>
            <label className="block text-sm font-bold text-[#26352E] mb-1.5">
              Household Members
            </label>
            <input
              type="number"
              min="1"
              max="25"
              value={kitState.members}
              onChange={(e) => setKitState((p) => ({ ...p, members: Number(e.target.value) }))}
              className="w-full px-4 py-2.5 text-base rounded-2xl border border-[#E8E5DD]"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#26352E] mb-1.5">
              Preparation Days
            </label>
            <input
              type="number"
              min="1"
              max="30"
              value={kitState.days}
              onChange={(e) => setKitState((p) => ({ ...p, days: Number(e.target.value) }))}
              className="w-full px-4 py-2.5 text-base rounded-2xl border border-[#E8E5DD]"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#26352E] mb-1.5">
              Primary Hazard Focus
            </label>
            <select
              value={kitState.disasterType}
              onChange={(e) => setKitState((p) => ({ ...p, disasterType: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-base rounded-2xl border border-[#E8E5DD] bg-white"
            >
              <option value="flood">Flood</option>
              <option value="earthquake">Earthquake</option>
              <option value="cyclone">Cyclone</option>
              <option value="general">General Emergency</option>
            </select>
          </div>

          <label className="flex items-center gap-2.5 text-sm font-semibold text-[#26352E] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={!!kitState.specialNeeds}
              onChange={(e) => setKitState((p) => ({ ...p, specialNeeds: e.target.checked }))}
              className="w-4 h-4 accent-[#174D3A]"
            />
            Include infant / elderly / special supply buffer
          </label>

          <div className="pt-4 border-t border-[#E8E5DD]">
            <div className="flex justify-between text-sm font-bold text-[#69766D] mb-2">
              <span>Kit Completion Score</span>
              <span className="text-[#287A59]">{pct}%</span>
            </div>
            <div className="w-full h-3 bg-[#F1EEE6] rounded-full overflow-hidden">
              <div className="h-full bg-[#287A59] transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
          <h2 className="text-xl font-bold text-[#26352E] mb-4">
            Recommended Supply Checklist ({preparedCount}/{items.length} Prepared)
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-base text-left">
              <thead>
                <tr className="border-b border-[#E8E5DD] text-xs uppercase text-[#69766D]">
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 px-3">Supply Item</th>
                  <th className="py-3 px-3 text-right">Required</th>
                  <th className="py-3 px-3 text-right">Prepared</th>
                  <th className="py-3 pl-3 text-right">Remaining</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E5DD]/60">
                {items.map((item) => {
                  const isDone = !!kitState.prepared?.[item.id];
                  return (
                    <tr
                      key={item.id}
                      onClick={() => togglePrepared(item.id)}
                      className="cursor-pointer hover:bg-[#F8F5EF]"
                    >
                      <td className="py-3.5 pr-3">
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5 text-[#287A59]" />
                        ) : (
                          <Circle className="w-5 h-5 text-[#69766D]/40" />
                        )}
                      </td>
                      <td
                        className={`py-3.5 px-3 font-semibold ${
                          isDone ? 'line-through text-[#69766D]' : 'text-[#26352E]'
                        }`}
                      >
                        {item.name}
                      </td>
                      <td className="py-3.5 px-3 text-right font-bold">
                        {item.required} {item.unit}
                      </td>
                      <td className="py-3.5 px-3 text-right text-[#287A59] font-bold">
                        {isDone ? item.required : 0}
                      </td>
                      <td className="py-3.5 pl-3 text-right text-[#69766D]">
                        {isDone ? 0 : item.required}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E8E5DD] flex items-start gap-2.5 text-sm text-[#69766D]">
            <Info className="w-5 h-5 text-[#174D3A] shrink-0 mt-0.5" />
            <span>
              Quantities are illustrative planning estimates. This tool does not provide medical
              diagnoses or medication prescriptions.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
