import React, { useState, useMemo } from 'react';
import { Search, Copy, Trash2, History as HistoryIcon } from 'lucide-react';
import { format } from 'date-fns';
import PageHeader from '../components/common/PageHeader';
import RiskBadge from '../components/common/RiskBadge';
import ConfirmModal from '../components/common/ConfirmModal';
import { useNotify } from '../components/common/NotificationContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS, generateId } from '../utils/storage';
import { SAMPLE_SCENARIOS } from '../data/sampleScenarios';

export default function SimulationHistory() {
  const notify = useNotify();
  const [scenarios, setScenarios] = useLocalStorage(STORAGE_KEYS.SCENARIOS, SAMPLE_SCENARIOS);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    return scenarios
      .filter((s) => {
        if (typeFilter !== 'all' && s.type !== typeFilter) return false;
        if (search.trim() && !s.name.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      })
      .sort((a, b) => {
        const da = new Date(a.createdAt).getTime();
        const db = new Date(b.createdAt).getTime();
        return sortOrder === 'newest' ? db - da : da - db;
      });
  }, [scenarios, search, typeFilter, sortOrder]);

  const handleDuplicate = (scen) => {
    const copy = {
      ...scen,
      id: generateId(scen.type),
      name: `${scen.name} (Copy)`,
      isDemo: false,
      createdAt: new Date().toISOString(),
    };
    setScenarios([copy, ...scenarios]);
    notify(`Duplicated "${scen.name}".`);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setScenarios((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    notify(`Deleted "${deleteTarget.name}".`, 'info');
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Simulation History"
        description="Search, filter, duplicate, or remove saved disaster scenarios."
        breadcrumbs={[{ label: 'Simulation History' }]}
      />

      <div className="bg-white rounded-3xl border border-[#E8E5DD] p-4 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#69766D] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search scenarios by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-base rounded-2xl border border-[#E8E5DD]"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-4 py-2.5 text-base rounded-2xl border border-[#E8E5DD] bg-white"
        >
          <option value="all">All Types</option>
          <option value="flood">Flood</option>
          <option value="earthquake">Earthquake</option>
        </select>
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="px-4 py-2.5 text-base rounded-2xl border border-[#E8E5DD] bg-white"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E5DD] shadow-xs overflow-hidden">
        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-base text-left">
              <thead>
                <tr className="bg-[#F8F5EF] border-b border-[#E8E5DD] text-xs uppercase text-[#69766D]">
                  <th className="py-3.5 px-5">Scenario Name</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Score</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E5DD]/60">
                {filtered.map((s) => {
                  const score =
                    (s.type === 'flood' ? s.results?.riskScore : s.results?.impactScore) || 0;
                  return (
                    <tr key={s.id} className="hover:bg-[#F8F5EF]/60">
                      <td className="py-3.5 px-5 font-bold text-[#26352E]">
                        {s.name}
                        {s.isDemo && (
                          <span className="ml-2 px-2 py-0.5 text-[10px] rounded-full bg-[#F1EEE6] text-[#69766D]">
                            DEMO
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 capitalize text-[#69766D]">{s.type}</td>
                      <td className="py-3.5 px-4 font-extrabold">{score}/100</td>
                      <td className="py-3.5 px-4">
                        <RiskBadge score={score} />
                      </td>
                      <td className="py-3.5 px-4 text-sm text-[#69766D]">
                        {format(new Date(s.createdAt), 'MMM d, yyyy HH:mm')}
                      </td>
                      <td className="py-3.5 px-5 text-right space-x-2">
                        <button
                          onClick={() => handleDuplicate(s)}
                          className="p-2 rounded-xl text-[#69766D] hover:text-[#174D3A] hover:bg-[#EAF3E9]"
                          title="Duplicate scenario"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(s)}
                          className="p-2 rounded-xl text-[#69766D] hover:text-[#C74747] hover:bg-red-50"
                          title="Delete scenario"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <HistoryIcon className="w-10 h-10 text-[#69766D]/40 mx-auto mb-2" />
            <p className="text-base text-[#69766D]">No matching scenarios found.</p>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Scenario"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
