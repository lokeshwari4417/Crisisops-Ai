import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Waves,
  Activity,
  PackageCheck,
  MapPin,
  ClipboardCheck,
  BriefcaseMedical,
  BarChart3,
  GitCompare,
  History,
  FileText,
  Info,
  ShieldAlert,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/', label: 'Overview Dashboard', icon: LayoutDashboard },
  { to: '/flood-simulator', label: 'Flood Risk Simulator', icon: Waves },
  { to: '/earthquake-simulator', label: 'Earthquake Simulator', icon: Activity },
  { to: '/resource-allocation', label: 'Resource Allocation', icon: PackageCheck },
  { to: '/evacuation-planner', label: 'Evacuation Planner', icon: MapPin },
  { to: '/checklist-center', label: 'Emergency Checklist', icon: ClipboardCheck },
  { to: '/emergency-kit', label: 'Emergency Kit Planner', icon: BriefcaseMedical },
  { to: '/analytics', label: 'Risk Analytics', icon: BarChart3 },
  { to: '/comparison', label: 'Scenario Comparison', icon: GitCompare },
  { to: '/history', label: 'Simulation History', icon: History },
  { to: '/reports', label: 'Reports Center', icon: FileText },
  { to: '/about', label: 'About & Methodology', icon: Info },
];

export default function Sidebar({ isOpen, onClose, collapsed, onToggleCollapse }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#26352E]/40 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-full bg-[#174D3A] text-white flex flex-col transition-all duration-250 ease-out lg:translate-x-0 lg:static lg:shrink-0 no-print ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'lg:w-20' : 'lg:w-72'} w-72`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="p-2.5 rounded-2xl bg-[#287A59] shadow-sm shrink-0">
              <ShieldAlert className="w-6 h-6 text-[#EAF3E9]" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-lg font-extrabold tracking-tight leading-none font-display">
                  CRISISOPS AI
                </div>
                <div className="text-xs text-[#DCEBDD]/85 mt-1 font-medium truncate">
                  Prepare. Simulate. Respond.
                </div>
              </div>
            )}
          </div>

          <button
            onClick={onClose}
            className="lg:hidden text-[#DCEBDD] hover:text-white p-1.5 rounded-lg"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex items-center justify-center p-1.5 rounded-lg text-[#DCEBDD]/80 hover:text-white hover:bg-white/10 transition-colors"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-[15px] font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-[#EAF3E9] text-[#174D3A] shadow-xs'
                      : 'text-[#DCEBDD]/90 hover:bg-white/10 hover:text-white'
                  } ${collapsed ? 'justify-center px-2' : ''}`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="p-4 m-3 rounded-2xl bg-[#287A59]/50 border border-white/10 text-xs text-[#DCEBDD]">
            <div className="font-bold text-white">Educational Platform</div>
            <div className="mt-0.5 text-[#DCEBDD]/80">Rule-Based Simulation Engine</div>
          </div>
        )}
      </aside>
    </>
  );
}
