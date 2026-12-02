import React, { useState } from 'react';
import { ClipboardCheck, Printer, RotateCcw, CheckSquare, Square, Info } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { useNotify } from '../components/common/NotificationContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../utils/storage';
import { CHECKLIST_CATEGORIES } from '../data/checklistData';

export default function ChecklistCenter() {
  const notify = useNotify();
  const [selectedCat, setSelectedCat] = useState('flood');
  const [filterStatus, setFilterStatus] = useState('all');
  const [progress, setProgress, resetProgress] = useLocalStorage(STORAGE_KEYS.CHECKLIST, {});

  const category = CHECKLIST_CATEGORIES.find((c) => c.id === selectedCat) || CHECKLIST_CATEGORIES[0];

  const toggleTask = (taskId) => {
    setProgress((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  const completedCount = category.tasks.filter((t) => progress[t.id]).length;
  const totalCount = category.tasks.length;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filteredTasks = category.tasks.filter((t) => {
    if (filterStatus === 'completed') return !!progress[t.id];
    if (filterStatus === 'pending') return !progress[t.id];
    return true;
  });

  const handleReset = () => {
    resetProgress();
    notify('All checklist progress has been reset.', 'info');
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Emergency Checklist Center"
        description="Practical disaster-specific preparedness checklists persisted in LocalStorage."
        breadcrumbs={[{ label: 'Emergency Checklist' }]}
        actions={
          <>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-[#E8E5DD] hover:bg-[#F1EEE6] text-sm font-bold text-[#26352E]"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-[#E8E5DD] hover:bg-red-50 text-sm font-bold text-[#C74747]"
            >
              <RotateCcw className="w-4 h-4" />
              Reset All
            </button>
          </>
        }
      />

      <div className="flex flex-wrap gap-2.5 no-print">
        {CHECKLIST_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedCat(c.id)}
            className={`px-5 py-2.5 rounded-2xl text-[15px] font-bold transition-all ${
              selectedCat === c.id
                ? 'bg-[#174D3A] text-white shadow-xs'
                : 'bg-white border border-[#E8E5DD] text-[#26352E] hover:bg-[#F1EEE6]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#26352E] flex items-center gap-2.5">
              <ClipboardCheck className="w-6 h-6 text-[#287A59]" />
              {category.label}
            </h2>
            <p className="text-sm text-[#69766D] mt-1 font-medium">
              {completedCount} of {totalCount} tasks completed ({pct}%)
            </p>
          </div>

          <div className="flex items-center gap-2 no-print">
            {['all', 'pending', 'completed'].map((f) => (
              <button
                key={f}
                onClick={() => setFilterStatus(f)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize transition-colors ${
                  filterStatus === f
                    ? 'bg-[#174D3A] text-white'
                    : 'bg-[#F8F5EF] text-[#69766D] hover:text-[#26352E]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full h-3 bg-[#F1EEE6] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#287A59] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="divide-y divide-[#E8E5DD]/70">
          {filteredTasks.map((task) => {
            const done = !!progress[task.id];
            return (
              <div
                key={task.id}
                onClick={() => toggleTask(task.id)}
                className="py-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F8F5EF] px-3 rounded-2xl transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  {done ? (
                    <CheckSquare className="w-5 h-5 text-[#287A59] shrink-0" />
                  ) : (
                    <Square className="w-5 h-5 text-[#69766D]/60 shrink-0" />
                  )}
                  <span
                    className={`text-base font-medium ${
                      done ? 'line-through text-[#69766D]' : 'text-[#26352E]'
                    }`}
                  >
                    {task.text}
                  </span>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                    task.priority === 'High'
                      ? 'bg-[#F5DCC7] text-[#9A4228]'
                      : task.priority === 'Medium'
                      ? 'bg-[#EFCB79]/40 text-[#7A5912]'
                      : 'bg-[#F1EEE6] text-[#69766D]'
                  }`}
                >
                  {task.priority}
                </span>
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-[#E8E5DD] flex items-start gap-2.5 text-sm text-[#69766D]">
          <Info className="w-5 h-5 text-[#174D3A] shrink-0 mt-0.5" />
          <span>
            Always follow official local emergency management and municipal authority instructions
            during an actual event.
          </span>
        </div>
      </div>
    </div>
  );
}
