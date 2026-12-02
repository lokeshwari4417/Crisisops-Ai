import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { NotificationProvider } from './components/common/NotificationContext';
import MainLayout from './components/layout/MainLayout';

import Dashboard from './pages/Dashboard';
import FloodSimulator from './pages/FloodSimulator';
import EarthquakeSimulator from './pages/EarthquakeSimulator';
import ResourceAllocation from './pages/ResourceAllocation';
import EvacuationPlanner from './pages/EvacuationPlanner';
import ChecklistCenter from './pages/ChecklistCenter';
import EmergencyKit from './pages/EmergencyKit';
import Analytics from './pages/Analytics';
import ScenarioComparison from './pages/ScenarioComparison';
import SimulationHistory from './pages/SimulationHistory';
import Reports from './pages/Reports';
import About from './pages/About';

export default function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <MainLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/flood-simulator" element={<FloodSimulator />} />
            <Route path="/earthquake-simulator" element={<EarthquakeSimulator />} />
            <Route path="/resource-allocation" element={<ResourceAllocation />} />
            <Route path="/evacuation-planner" element={<EvacuationPlanner />} />
            <Route path="/checklist-center" element={<ChecklistCenter />} />
            <Route path="/emergency-kit" element={<EmergencyKit />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/comparison" element={<ScenarioComparison />} />
            <Route path="/history" element={<SimulationHistory />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </MainLayout>
      </NotificationProvider>
    </BrowserRouter>
  );
}
