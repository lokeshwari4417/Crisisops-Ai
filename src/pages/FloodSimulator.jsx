import React, { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Waves, Play, RotateCcw, Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import RiskBadge from '../components/common/RiskBadge';
import { useNotify } from '../components/common/NotificationContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS, generateId } from '../utils/storage';
import { validateNumber, validateRequiredText } from '../utils/validation';
import { runFloodSimulation } from '../engine/floodSimulation';
import { SAMPLE_SCENARIOS } from '../data/sampleScenarios';
import '../components/charts/chartSetup';

const DEFAULT_INPUTS = {
  name: 'Riverdale Monsoon Scenario',
  rainfallIntensity: 110,
  riverLevel: 5.8,
  drainageCondition: 'moderate',
  elevationCategory: 'low',
  populationDensity: 'high',
  rainfallDuration: 12,
  populationCount: 22000,
  availableRescueUnits: 12,
};

export default function FloodSimulator() {
  const notify = useNotify();
  const [scenarios, setScenarios] = useLocalStorage(STORAGE_KEYS.SCENARIOS, SAMPLE_SCENARIOS);
  const [inputs, setInputs] = useState(DEFAULT_INPUTS);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(() => runFloodSimulation(DEFAULT_INPUTS));

  const handleChange = (field, value) => {
    setInputs((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const validateAll = () => {
    const newErrors = {
      name: validateRequiredText(inputs.name, 'Scenario name'),
      rainfallIntensity: validateNumber(inputs.rainfallIntensity, 0, 300, 'Rainfall intensity'),
      riverLevel: validateNumber(inputs.riverLevel, 0, 15, 'River level'),
      rainfallDuration: validateNumber(inputs.rainfallDuration, 1, 72, 'Rainfall duration'),
      populationCount: validateNumber(inputs.populationCount, 100, 1000000, 'Population count'),
      availableRescueUnits: validateNumber(inputs.availableRescueUnits, 0, 500, 'Rescue units'),
    };
    const filtered = Object.fromEntries(Object.entries(newErrors).filter(([, v]) => v));
    setErrors(filtered);
    return Object.keys(filtered).length === 0;
  };

  const handleRun = (e) => {
    e.preventDefault();
    if (!validateAll()) {
      notify('Please fix validation errors before running simulation.', 'error');
      return;
    }
    setResult(runFloodSimulation(inputs));
    notify('Flood risk simulation updated.', 'info');
  };

  const handleSave = () => {
    if (!validateAll()) {
      notify('Please fix validation errors before saving.', 'error');
      return;
    }
    const simResult = runFloodSimulation(inputs);
    setResult(simResult);
    const newScenario = {
      id: generateId('flood'),
      name: inputs.name.trim(),
      type: 'flood',
      isDemo: false,
      createdAt: new Date().toISOString(),
      inputs: { ...inputs },
      results: simResult,
    };
    setScenarios([newScenario, ...scenarios]);
    notify(`Saved "${newScenario.name}" to Simulation History.`);
  };

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS);
    setErrors({});
    setResult(runFloodSimulation(DEFAULT_INPUTS));
    notify('Flood simulator reset to defaults.', 'info');
  };

  const loadDemo = (demo) => {
    setInputs({ ...demo.inputs, name: demo.name });
    setErrors({});
    setResult(runFloodSimulation(demo.inputs));
    notify(`Loaded "${demo.name}"`, 'info');
  };

  const demoFloods = SAMPLE_SCENARIOS.filter((s) => s.type === 'flood');

  const chartData = {
    labels: [
      'Rainfall Intensity',
      'River Level',
      'Drainage',
      'Elevation',
      'Pop. Density',
      'Duration',
    ],
    datasets: [
      {
        label: 'Risk Contribution (pts)',
        data: [
          result.contributions.rainfallIntensity,
          result.contributions.riverLevel,
          result.contributions.drainageCondition,
          result.contributions.elevationCategory,
          result.contributions.populationDensity,
          result.contributions.rainfallDuration,
        ],
        backgroundColor: '#174D3A',
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Flood Risk Simulator"
        description="Illustrative weighted scoring model (0–100) for flood preparedness planning."
        breadcrumbs={[{ label: 'Flood Risk Simulator' }]}
        actions={
          <div className="flex flex-wrap gap-2">
            {demoFloods.map((d, i) => (
              <button
                key={d.id}
                type="button"
                onClick={() => loadDemo(d)}
                className="px-4 py-2 text-sm font-bold rounded-xl bg-white border border-[#E8E5DD] hover:border-[#174D3A] text-[#26352E] transition-colors"
              >
                Demo {i + 1}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleRun}
          className="lg:col-span-5 bg-white rounded-3xl border border-[#E8E5DD] p-6 sm:p-7 shadow-xs space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E8E5DD]">
            <Waves className="w-5 h-5 text-[#174D3A]" />
            <h2 className="text-xl font-bold text-[#26352E]">Scenario Parameters</h2>
          </div>

          <div>
            <label className="block text-sm font-bold text-[#26352E] mb-1.5">
              Scenario Name
            </label>
            <input
              type="text"
              value={inputs.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full px-4 py-2.5 text-base rounded-2xl border border-[#E8E5DD] focus:outline-none focus:border-[#174D3A]"
            />
            {errors.name && <p className="text-xs text-[#C74747] mt-1">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">
                Rainfall (mm/hr): <span className="text-[#174D3A]">{inputs.rainfallIntensity}</span>
              </label>
              <input
                type="range"
                min="0"
                max="300"
                value={inputs.rainfallIntensity}
                onChange={(e) => handleChange('rainfallIntensity', Number(e.target.value))}
                className="w-full accent-[#174D3A]"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">
                River Level (m): <span className="text-[#174D3A]">{inputs.riverLevel}</span>
              </label>
              <input
                type="range"
                min="0"
                max="15"
                step="0.1"
                value={inputs.riverLevel}
                onChange={(e) => handleChange('riverLevel', Number(e.target.value))}
                className="w-full accent-[#174D3A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">
                Drainage Condition
              </label>
              <select
                value={inputs.drainageCondition}
                onChange={(e) => handleChange('drainageCondition', e.target.value)}
                className="w-full px-3.5 py-2.5 text-base rounded-2xl border border-[#E8E5DD] bg-white"
              >
                <option value="good">Good (Clear)</option>
                <option value="moderate">Moderate</option>
                <option value="poor">Poor</option>
                <option value="blocked">Blocked / Clogged</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">
                Ground Elevation
              </label>
              <select
                value={inputs.elevationCategory}
                onChange={(e) => handleChange('elevationCategory', e.target.value)}
                className="w-full px-3.5 py-2.5 text-base rounded-2xl border border-[#E8E5DD] bg-white"
              >
                <option value="high">Highland</option>
                <option value="medium">Medium Elevation</option>
                <option value="low">Low-Lying</option>
                <option value="coastal_basin">Coastal / River Basin</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">
                Population Density
              </label>
              <select
                value={inputs.populationDensity}
                onChange={(e) => handleChange('populationDensity', e.target.value)}
                className="w-full px-3.5 py-2.5 text-base rounded-2xl border border-[#E8E5DD] bg-white"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="very_high">Very High</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">
                Duration (hrs)
              </label>
              <input
                type="number"
                min="1"
                max="72"
                value={inputs.rainfallDuration}
                onChange={(e) => handleChange('rainfallDuration', e.target.value)}
                className="w-full px-3.5 py-2.5 text-base rounded-2xl border border-[#E8E5DD]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">
                Scenario Population
              </label>
              <input
                type="number"
                min="100"
                max="1000000"
                value={inputs.populationCount}
                onChange={(e) => handleChange('populationCount', e.target.value)}
                className="w-full px-3.5 py-2.5 text-base rounded-2xl border border-[#E8E5DD]"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#26352E] mb-1.5">
                Available Rescue Units
              </label>
              <input
                type="number"
                min="0"
                max="500"
                value={inputs.availableRescueUnits}
                onChange={(e) => handleChange('availableRescueUnits', e.target.value)}
                className="w-full px-3.5 py-2.5 text-base rounded-2xl border border-[#E8E5DD]"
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
              className="inline-flex items-center justify-center gap-2 px-3.5 py-3 rounded-2xl bg-[#F1EEE6] hover:bg-[#E8E5DD] text-[#26352E] text-sm font-bold transition-colors"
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
                  Illustrative Flood Risk Score
                </div>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="text-5xl font-extrabold text-[#26352E] font-display">
                    {result.riskScore}
                  </span>
                  <span className="text-base font-bold text-[#69766D]">/ 100</span>
                  <RiskBadge score={result.riskScore} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-right">
                <div className="p-3.5 rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD]">
                  <div className="text-xs text-[#69766D]">Est. Exposed</div>
                  <div className="text-xl font-extrabold text-[#26352E]">
                    {result.estimatedExposedPopulation.toLocaleString()}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#F8F5EF] border border-[#E8E5DD]">
                  <div className="text-xs text-[#69766D]">Est. Displaced</div>
                  <div className="text-xl font-extrabold text-[#26352E]">
                    {result.estimatedDisplaced.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-bold text-[#26352E] mb-3">
                Risk Contribution Breakdown
              </h3>
              <div className="h-56">
                <Bar
                  data={chartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, max: 30 } },
                  }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
              <h3 className="text-lg font-bold text-[#26352E] mb-3">
                Estimated Resource Demand
              </h3>
              <div className="space-y-2.5 text-base">
                <div className="flex justify-between">
                  <span className="text-[#69766D]">Rescue Vehicles</span>
                  <span className="font-bold">{result.resourceDemand.rescueVehicles}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#69766D]">Rescue Unit Gap</span>
                  <span
                    className={`font-bold ${
                      result.resourceDemand.rescueGap > 0 ? 'text-[#C74747]' : 'text-[#287A59]'
                    }`}
                  >
                    {result.resourceDemand.rescueGap}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#69766D]">Ambulances</span>
                  <span className="font-bold">{result.resourceDemand.ambulances}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#69766D]">Emergency Kits</span>
                  <span className="font-bold">
                    {result.resourceDemand.emergencyKits.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#69766D]">Drinking Water Packs</span>
                  <span className="font-bold">
                    {result.resourceDemand.drinkingWaterPacks.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#69766D]">Shelter Capacity</span>
                  <span className="font-bold">
                    {result.resourceDemand.shelterCapacity.toLocaleString()} beds
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-[#E8E5DD] p-6 shadow-xs">
              <h3 className="text-lg font-bold text-[#26352E] mb-3">
                Suggested Preparedness Actions
              </h3>
              <ul className="space-y-3 text-sm text-[#26352E]">
                {result.actions.map((act, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#287A59] shrink-0 mt-0.5" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-3 border-t border-[#E8E5DD] flex items-start gap-2 text-xs text-[#69766D]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#E9A08B]" />
                <span>
                  Illustrative educational model only. Thresholds are design choices, not official
                  flood warnings.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
