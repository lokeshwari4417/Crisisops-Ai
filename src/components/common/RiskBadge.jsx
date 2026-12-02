import React from 'react';

export default function RiskBadge({ score, label: customLabel }) {
  const s = Math.max(0, Math.min(100, Number(score) || 0));
  let label = 'Low';
  let badgeClass = 'bg-[#EAF3E9] text-[#174D3A] border-[#DCEBDD]';
  let dotClass = 'bg-[#287A59]';

  if (s >= 75) {
    label = 'Critical';
    badgeClass = 'bg-red-50 text-[#C74747] border-red-200';
    dotClass = 'bg-[#C74747]';
  } else if (s >= 50) {
    label = 'High';
    badgeClass = 'bg-[#F5DCC7]/60 text-[#9A4228] border-[#E9A08B]';
    dotClass = 'bg-[#E9A08B]';
  } else if (s >= 25) {
    label = 'Moderate';
    badgeClass = 'bg-[#EFCB79]/30 text-[#7A5912] border-[#EFCB79]';
    dotClass = 'bg-[#D9A83E]';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badgeClass}`}
    >
      <span className={`w-2 h-2 rounded-full ${dotClass}`} />
      {customLabel || label}
    </span>
  );
}
