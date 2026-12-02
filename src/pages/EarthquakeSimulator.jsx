import React, { useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Activity, Play, RotateCcw, Save, AlertCircle, ShieldAlert } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import RiskBadge from '../components/common/RiskBadge';
import { useNotify } from '../components/common/NotificationContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS, generateId } from '../utils/storage';
import { validateNumber, validateRequiredText } from '../utils/validation';
import { runEarthquakeSimulation } from '../engine/earthquakeSimulation';
import { SAMPLE_SCENARIOS } from '../data/sampleScenarios';
import '../components/charts/chartSetup';

const DEFAULT_EQ = {
  name: 'Urban Faultline Scenario',
  magnitude: 6.2,
  distanceKm: 25,
  soilCondition: 'soft_soil',
  buildingVulnerability: 'aging_masonry',
  populationDensity: 'high',
  populationCount: 25000,
  buildingCount: 4500,
};

export default function EarthquakeSimulator() {
  const notify = useNotify();
  const [scenarios, setScenarios] = useLocalStorage(STORAGE_KEYS.SCENARIOS, SAMPLE_SCENARIOS);
  const [inputs, setInputs] = useState(DEFAULT_EQ);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(() => runEarthquakeSimulation(DEFAULT_EQ));
  const [pinnedConfig, setPinnedConfig] = useState(null);

  const handleChange = (field, value) => {
    setInputs((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const validateAll = () => {
    const newErrors = {
      name: validateRequiredText(inputs.name, 'Scenario name'),
      magnitude: validateNumber(inputs.magnitude, 3.0, 9.0, 'Magnitude'),
      distanceKm: validateNumber(inputs.distanceKm, 1, 250, 'Distance from epicentre'),
      populationCount: validateNumber(inputs.populationCount, 100, 2000000, 'Population count'),
      buildingCount: validateNumber(inputs.buildingCount, 10, 500000, 'Building count'),
    };
    const filtered = Object.fromEntries(Object.entries(newErrors).filter(([, v]) => v));
    setErrors(filtered);
    return Object.keys(filtered).length === 0;
  };

  const handleRun = (e) => {
    e.preventDefault();
    if (!validateAll()) {
      notify('Please fix validation errors.', 'error');
      return;
    }
    setResult(runEarthquakeSimulation(inputs));
    notify('Earthquake impact simulation updated.', 'info');
  };

  const handleSave = () => {
    if (!validateAll()) {
      notify('Please fix validation errors before saving.', 'error');
      return;
    }
    const simResult = runEarthquakeSimulation(inputs);
    setResult(simResult);
    const newScenario = {
      id: generateId('eq'),
      name: inputs.name.trim(),
      type: 'earthquake',
      isDemo: false,
      createdAt: new Date().toISOString(),
      inputs: { ...inputs },
      results: simResult,
    };
    setScenarios([newScenario, ...scenarios]);
    notify(`Saved "${newScenario.name}" to Simulation History.`);
  };

  const handleReset = () => {
    setInputs(DEFAULT_EQ);
    setErrors({});
    setResult(runEarthquakeSimulation(DEFAULT_EQ));
    notify('Earthquake simulator reset.', 'info');
  };

  const vulnChartData = {
    labels: ['High Vulnerability (%)', 'Moderate Vulnerability (%)', 'Low Vulnerability (%)'],
    datasets: [
      {
        data: [
          result.vulnerabilityDistribution.high,
          result.vulnerabilityDistribution.moderate,
          result.vulnerabilityDistribution.low,
        ],
        backgroundColor: ['#C74747', '#EFCB79', '#287A59'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Earthquake Impact Simulator"
        description="Simplified mathematical scoring model for seismic preparedness & triage planning."
        breadcrumbs={[{ label: 'Earthquake Simulator' }]}
        actions={
          <button
            type="button"
            onClick={() => {
              setPinnedConfig({ name: inputs.name, inputs: { ...inputs }, result });
              notify('Current configuration pinned for side-by-side comparison.', 'info');
            }}
            className="px-4 py-2.5 text-sm font-bold rounded-2xl bg-white border border-[#E8E5DD] hover:border-[#174D3A] text-[#26352E] transition-colors"
          >
            Pin Config to Compare
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleRun}
          className="lg:col-span-5 bg-white rounded-3xl border border-[#E8E5DD] p-6 sm:p-7 shadow-xs space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E8E5DD]">
            <Activity className="w-5 h-5 text-[#174D3A]" />
            <h2 className="text-xl font-bold text-[#26352E]">Seismic Parameters</h2>
          </div>

          <div>
            <label className="block text-sm font-bold text-[#26352E] mb-1.5">
              Scenario Name
            </label>
            <input
              type="text"
              value={inputs.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full px-4 py-2.5 text-base rounded-2xl border border-[#E8E5DD]"
            />
            {errors.name && <p className="text-xs text-[#C74747] mt-1">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">
                Magnitude (Mw): <span className="text-[#174D3A]">{inputs.magnitude}</span>
              </label>
              <input
                type="range"
                min="3.0"
                max="9.0"
                step="0.1"
                value={inputs.magnitude}
                onChange={(e) => handleChange('magnitude', Number(e.target.value))}
                className="w-full accent-[#174D3A]"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">
                Distance (km): <span className="text-[#174D3A]">{inputs.distanceKm}</span>
              </label>
              <input
                type="range"
                min="1"
                max="250"
                value={inputs.distanceKm}
                onChange={(e) => handleChange('distanceKm', Number(e.target.value))}
                className="w-full accent-[#174D3A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">
                Soil Condition
              </label>
              <select
                value={inputs.soilCondition}
                onChange={(e) => handleChange('soilCondition', e.target.value)}
                className="w-full px-3.5 py-2.5 text-base rounded-2xl border border-[#E8E5DD] bg-white"
              >
                <option value="rock">Bedrock (Low Amp)</option>
                <option value="stiff_soil">Stiff Soil</option>
                <option value="soft_soil">Soft Alluvial Soil</option>
                <option value="liquefiable">Liquefiable Soil</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">
                Building Vulnerability
              </label>
              <select
                value={inputs.buildingVulnerability}
                onChange={(e) => handleChange('buildingVulnerability', e.target.value)}
                className="w-full px-3.5 py-2.5 text-base rounded-2xl border border-[#E8E5DD] bg-white"
              >
                <option value="modern_seismic">Modern Seismic Code</option>
                <option value="standard_code">Standard Code</option>
                <option value="aging_masonry">Aging Masonry</option>
                <option value="unreinforced">Unreinforced</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">Density</label>
              <select
                value={inputs.populationDensity}
                onChange={(e) => handleChange('populationDensity', e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-2xl border border-[#E8E5DD] bg-white"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="very_high">Very High</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">Population</label>
              <input
                type="number"
                value={inputs.populationCount}
                onChange={(e) => handleChange('populationCount', e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-2xl border border-[#E8E5DD]"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">Buildings</label>
              <input
                type="number"
                value={inputs.buildingCount}
                onChange={(e) => handleChange('buildingCount', e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-2xl border border-[#E8E5DD]"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#174D3A] hover:bg-[#287A59] text-white text-[15px] font-bold transition-all active:scale-98"
            >
              <Play className="w-4 h-4" />
              Run Simulation
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#287A59] hover:bg-[#174D3A] text-white text-[15px] font-bold transition-all active:scale-98"
            >
              <Save className="w-4 h-4" />
              Save
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-3 rounded-2xl bg-[#F1EEE6] hover:bg-[#E8E5DD] text-[#26352E] text-sm font-bold"
              aria-label="Reset"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 sm:p-7 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E8E5DD]">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#69766D]">
                  Illustrative Impact Score
                </div>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="text-5xl font-extrabold text-[#26352E] font-display">
                    {result.impactScore}
                  </span>
                  <span className="text-base font-bold text-[#69766D]">/ 100</span>
                  <RiskBadge score={result.impactScore} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-right">
                <div className="p-3.5 rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD]">
                  <div className="text-xs text-[#69766D]">Est. Affected</div>
                  <div className="text-xl font-extrabold text-[#26352E]">
                    {result.estimatedAffectedPopulation.toLocaleString()}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD]">
                  <div className="text-xs text-[#69766D]">Inspections</div>
                  <div className="text-xl font-extrabold text-[#26352E]">
                    {result.buildingsRequiringInspection.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="h-52">
                <Doughnut
                  data={vulnChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom' } },
                  }}
                />
              </div>

              <div className="space-y-3">
                <h3 className="text-lg font-bold text-[#26352E]">Priority Triage Zones</h3>
                {result.priorityZones.map((pz, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD]">
                    <div className="flex items-center justify-between text-xs font-bold text-[#26352E]">
                      <span>{pz.zone}</span>
                      <span className="text-[#174D3A]">{pz.priority}</span>
                    </div>
                    <p className="text-xs text-[#69766D] mt-1">{pz.focus}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#E8E5DD] flex items-start gap-2 text-xs text-[#69766D]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#E9A08B]" />
              <span>
                Simplified educational model. Does NOT predict actual structural damage or PGA.
              </span>
            </div>
          </div>

          {pinnedConfig && (
            <div className="bg-white rounded-3xl border border-[#DCEBDD] p-6 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-base font-bold text-[#26352E]">
                  <ShieldAlert className="w-5 h-5 text-[#174D3A]" />
                  <span>Comparison: Pinned vs Current</span>
                </div>
                <button
                  onClick={() => setPinnedConfig(null)}
                  className="text-xs font-bold text-[#69766D] hover:text-[#C74747]"
                >
                  Clear Pin
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-2xl bg-[#F8F5EF]">
                  <div className="text-xs text-[#69766D]">Pinned: {pinnedConfig.name}</div>
                  <div className="text-2xl font-extrabold text-[#26352E] mt-1">
                    {pinnedConfig.result.impactScore}/100
                  </div>
                  <div className="text-xs text-[#69766D]">
                    Mw {pinnedConfig.inputs.magnitude} • {pinnedConfig.inputs.distanceKm} km
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-[#EAF3E9]">
                  <div className="text-xs text-[#174D3A]">Current: {inputs.name}</div>
                  <div className="text-2xl font-extrabold text-[#174D3A] mt-1">
                    {result.impactScore}/100
                  </div>
                  <div className="text-xs text-[#174D3A]/80">
                    Mw {inputs.magnitude} • {inputs.distanceKm} km
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
