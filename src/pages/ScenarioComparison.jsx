import React, { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { GitCompare } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import RiskBadge from '../components/common/RiskBadge';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../utils/storage';
import { SAMPLE_SCENARIOS } from '../data/sampleScenarios';
import '../components/charts/chartSetup';

export default function ScenarioComparison() {
  const [scenarios] = useLocalStorage(STORAGE_KEYS.SCENARIOS, SAMPLE_SCENARIOS);
  const [idA, setIdA] = useState(scenarios[0]?.id || '');
  const [idB, setIdB] = useState(scenarios[1]?.id || scenarios[0]?.id || '');

  const scenA = scenarios.find((s) => s.id === idA);
  const scenB = scenarios.find((s) => s.id === idB);

  const getScore = (s) =>
    !s ? 0 : (s.type === 'flood' ? s.results?.riskScore : s.results?.impactScore) || 0;
  const getExposed = (s) =>
    !s
      ? 0
      : (s.type === 'flood'
          ? s.results?.estimatedExposedPopulation
          : s.results?.estimatedAffectedPopulation) || 0;

  if (scenarios.length < 2) {
    return (
      <div className="space-y-8">
        <PageHeader
          title="Scenario Comparison"
          description="Compare two saved disaster scenarios side by side."
          breadcrumbs={[{ label: 'Scenario Comparison' }]}
        />
        <div className="bg-white rounded-3xl border border-[#E8E5DD] p-12 text-center text-base text-[#69766D]">
          Save at least two scenarios to use side-by-side comparison.
        </div>
      </div>
    );
  }

  const scoreA = getScore(scenA);
  const scoreB = getScore(scenB);
  const diff = Math.abs(scoreA - scoreB);

  const chartData = {
    labels: ['Risk / Impact Score', 'Est. Exposed (in 1,000s)'],
    datasets: [
      {
        label: scenA?.name.slice(0, 22) || 'Scenario A',
        data: [scoreA, Math.round(getExposed(scenA) / 1000)],
        backgroundColor: '#174D3A',
        borderRadius: 8,
      },
      {
        label: scenB?.name.slice(0, 22) || 'Scenario B',
        data: [scoreB, Math.round(getExposed(scenB) / 1000)],
        backgroundColor: '#E9A08B',
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Scenario Comparison"
        description="Side-by-side evaluation of two saved disaster scenarios."
        breadcrumbs={[{ label: 'Scenario Comparison' }]}
      />

      <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold text-[#69766D] mb-1.5">Scenario A</label>
          <select
            value={idA}
            onChange={(e) => setIdA(e.target.value)}
            className="w-full px-4 py-2.5 text-base rounded-2xl border border-[#E8E5DD] bg-white font-semibold"
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.type})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold text-[#69766D] mb-1.5">Scenario B</label>
          <select
            value={idB}
            onChange={(e) => setIdB(e.target.value)}
            className="w-full px-4 py-2.5 text-base rounded-2xl border border-[#E8E5DD] bg-white font-semibold"
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.type})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[scenA, scenB].map((s, idx) => {
          if (!s) return null;
          const sc = getScore(s);
          return (
            <div key={idx} className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#174D3A]">
                  Scenario {idx === 0 ? 'A' : 'B'} &bull; {s.type}
                </span>
                <RiskBadge score={sc} />
              </div>
              <h3 className="text-xl font-bold text-[#26352E]">{s.name}</h3>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="p-4 rounded-2xl bg-[#F8F5EF]">
                  <div className="text-xs text-[#69766D]">Score</div>
                  <div className="text-3xl font-extrabold text-[#26352E] font-display">
                    {sc}/100
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-[#F8F5EF]">
                  <div className="text-xs text-[#69766D]">Est. Exposed</div>
                  <div className="text-3xl font-extrabold text-[#26352E] font-display">
                    {getExposed(s).toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <div className="text-xs font-bold text-[#69766D] mb-2">
                  Top Recommendations
                </div>
                <ul className="space-y-1.5 text-sm text-[#26352E] list-disc pl-4">
                  {(s.results?.actions || []).slice(0, 3).map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-[#26352E] flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-[#174D3A]" />
            Comparison Summary
          </h3>
          <span className="text-sm font-semibold text-[#69766D]">
            Score Difference: <strong className="text-[#26352E]">{diff} pts</strong>
          </span>
        </div>
        <div className="h-64">
          <Bar
            data={chartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              scales: { y: { beginAtZero: true } },
            }}
          />
        </div>
      </div>
    </div>
  );
}
