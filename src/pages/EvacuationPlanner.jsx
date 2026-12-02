import React, { useState, useMemo } from 'react';
import { MapPin, RotateCcw, AlertTriangle, Navigation, ShieldCheck } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { useNotify } from '../components/common/NotificationContext';
import { MAP_NODES, MAP_EDGES } from '../data/mapData';
import { findPrimaryAndAlternativeRoutes } from '../engine/routePlanner';

const NODE_COLORS = {
  residential: '#174D3A',
  affected: '#C74747',
  shelter: '#287A59',
  hospital: '#0D9488',
  emergency: '#D9A83E',
  junction: '#69766D',
};

export default function EvacuationPlanner() {
  const notify = useNotify();
  const [startId, setStartId] = useState('N5');
  const [endId, setEndId] = useState('N4');
  const [blockedEdges, setBlockedEdges] = useState(['E3']);

  const { primary, alternative } = useMemo(
    () => findPrimaryAndAlternativeRoutes(MAP_NODES, MAP_EDGES, startId, endId, blockedEdges),
    [startId, endId, blockedEdges]
  );

  const toggleEdgeBlock = (edgeId, roadName) => {
    setBlockedEdges((prev) => {
      const exists = prev.includes(edgeId);
      const next = exists ? prev.filter((id) => id !== edgeId) : [...prev, edgeId];
      notify(
        exists ? `Unblocked ${roadName}` : `Marked ${roadName} as blocked`,
        exists ? 'info' : 'error'
      );
      return next;
    });
  };

  const handleReset = () => {
    setStartId('N5');
    setEndId('N4');
    setBlockedEdges(['E3']);
    notify('Evacuation map reset to default.', 'info');
  };

  const primaryEdgeSet = new Set(primary.found ? primary.edgeIds : []);
  const altEdgeSet = new Set(alternative?.found ? alternative.edgeIds : []);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Interactive Evacuation Planner"
        description="Offline graph-based route planner (Dijkstra) on fictional Riverdale Sector."
        breadcrumbs={[{ label: 'Evacuation Planner' }]}
        actions={
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-[#E8E5DD] hover:bg-[#F1EEE6] text-sm font-bold text-[#26352E] transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Map
          </button>
        }
      />

      <div className="bg-[#F5DCC7]/60 border border-[#E9A08B] rounded-2xl p-4 flex items-start gap-3 text-sm text-[#26352E]">
        <AlertTriangle className="w-5 h-5 text-[#9A4228] shrink-0 mt-0.5" />
        <span>
          <strong>Disclaimer:</strong> Routes are hypothetical planning demonstrations and are not
          verified safe routes for actual emergencies.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs space-y-4">
            <h2 className="text-xl font-bold text-[#26352E] flex items-center gap-2">
              <Navigation className="w-5 h-5 text-[#174D3A]" /> Route Configuration
            </h2>

            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">
                Starting Point
              </label>
              <select
                value={startId}
                onChange={(e) => setStartId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base rounded-2xl border border-[#E8E5DD] bg-white"
              >
                {MAP_NODES.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">
                Destination Shelter / Facility
              </label>
              <select
                value={endId}
                onChange={(e) => setEndId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base rounded-2xl border border-[#E8E5DD] bg-white"
              >
                {MAP_NODES.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 border-t border-[#E8E5DD] space-y-3">
              {primary.found ? (
                <div className="p-4 rounded-2xl bg-[#EAF3E9] border border-[#DCEBDD]">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#174D3A]">
                    Primary Suggested Route
                  </div>
                  <div className="text-2xl font-extrabold text-[#26352E] mt-1 font-display">
                    {primary.distance} km
                  </div>
                  <div className="text-xs text-[#69766D] mt-1 font-medium">
                    {primary.path
                      .map((id) => MAP_NODES.find((n) => n.id === id)?.label.split(' ')[0])
                      .join(' → ')}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-[#C74747] font-semibold">
                  {primary.reason}
                </div>
              )}

              {alternative?.found && (
                <div className="p-4 rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD]">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#287A59]">
                    Alternative Route
                  </div>
                  <div className="text-xl font-extrabold text-[#26352E] mt-1 font-display">
                    {alternative.distance} km
                  </div>
                  <div className="text-xs text-[#69766D] mt-1 font-medium">
                    {alternative.path
                      .map((id) => MAP_NODES.find((n) => n.id === id)?.label.split(' ')[0])
                      .join(' → ')}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
            <h3 className="text-base font-bold text-[#26352E] mb-2">
              Click a road on the map to block/unblock
            </h3>
            <p className="text-sm text-[#69766D]">
              Blocked roads ({blockedEdges.length}):{' '}
              {blockedEdges.length > 0
                ? blockedEdges
                    .map((id) => MAP_EDGES.find((e) => e.id === id)?.roadName)
                    .join(', ')
                : 'None'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E8E5DD] p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 px-1">
            <div className="text-base font-bold text-[#26352E] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#174D3A]" />
              Riverdale Sector — Offline Grid Map
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#69766D]">
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-1.5 rounded-full bg-[#174D3A] inline-block" /> Primary
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-1.5 rounded-full bg-[#EFCB79] inline-block" /> Alternative
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-1.5 rounded-full bg-[#C74747] inline-block" /> Blocked
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#287A59]" /> Shelter
              </span>
            </div>
          </div>

          <div className="w-full overflow-x-auto rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD]">
            <svg viewBox="0 0 800 500" className="w-full h-auto min-w-[600px]">
              {MAP_EDGES.map((edge) => {
                const from = MAP_NODES.find((n) => n.id === edge.from);
                const to = MAP_NODES.find((n) => n.id === edge.to);
                const isBlocked = blockedEdges.includes(edge.id);
                const isPrimary = primaryEdgeSet.has(edge.id);
                const isAlt = !isPrimary && altEdgeSet.has(edge.id);

                let stroke = '#D3CEC4';
                let strokeWidth = 4;
                let dashArray = '';

                if (isBlocked) {
                  stroke = '#C74747';
                  strokeWidth = 4;
                  dashArray = '6,6';
                } else if (isPrimary) {
                  stroke = '#174D3A';
                  strokeWidth = 6;
                } else if (isAlt) {
                  stroke = '#D9A83E';
                  strokeWidth = 5;
                  dashArray = '8,4';
                }

                const midX = (from.x + to.x) / 2;
                const midY = (from.y + to.y) / 2;

                return (
                  <g
                    key={edge.id}
                    onClick={() => toggleEdgeBlock(edge.id, edge.roadName)}
                    className="cursor-pointer"
                  >
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke="transparent"
                      strokeWidth={18}
                    />
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      strokeDasharray={dashArray}
                      strokeLinecap="round"
                    />
                    <rect
                      x={midX - 22}
                      y={midY - 10}
                      width="44"
                      height="20"
                      rx="6"
                      fill="#FFFFFF"
                      stroke="#E8E5DD"
                    />
                    <text
                      x={midX}
                      y={midY + 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill={isBlocked ? '#C74747' : '#26352E'}
                    >
                      {isBlocked ? 'BLK' : `${edge.distance}k`}
                    </text>
                  </g>
                );
              })}

              {MAP_NODES.map((node) => {
                const isStart = node.id === startId;
                const isEnd = node.id === endId;
                const color = NODE_COLORS[node.type] || '#69766D';

                return (
                  <g key={node.id}>
                    {(isStart || isEnd) && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="21"
                        fill="none"
                        stroke={isStart ? '#174D3A' : '#287A59'}
                        strokeWidth="3"
                        strokeDasharray="4,3"
                      />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="13"
                      fill={color}
                      stroke="#FFFFFF"
                      strokeWidth="3"
                    />
                    <text
                      x={node.x}
                      y={node.y + 27}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#26352E"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
