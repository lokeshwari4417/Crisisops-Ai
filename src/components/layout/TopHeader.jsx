import React, { useState } from 'react';
import { Menu, Calendar, HardDrive } from 'lucide-react';
import { format } from 'date-fns';

export default function TopHeader({ onMenuClick }) {
  const [today] = useState(() => format(new Date(), 'EEE, MMM d, yyyy'));

  return (
    <header className="sticky top-0 z-30 bg-[#F8F5EF]/90 backdrop-blur-md border-b border-[#E8E5DD] px-4 sm:px-8 py-3.5 flex items-center justify-between no-print">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl text-[#26352E] hover:bg-[#F1EEE6] transition-colors"
          aria-label="Open navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:block text-sm font-bold text-[#174D3A] tracking-tight">
          Intelligent Disaster Preparedness &amp; Risk Simulation
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs sm:text-sm font-medium text-[#69766D]">
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E8E5DD] shadow-2xs">
          <HardDrive className="w-4 h-4 text-[#287A59]" />
          <span>LocalStorage • Offline Ready</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E8E5DD] shadow-2xs">
          <Calendar className="w-4 h-4 text-[#174D3A]" />
          <span>{today}</span>
        </div>
      </div>
    </header>
  );
}
