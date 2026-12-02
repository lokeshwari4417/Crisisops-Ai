# CrisisOps AI — Prepare. Simulate. Respond.

**Intelligent Disaster Preparedness, Risk Simulation and Emergency Resource Management System**

CrisisOps AI is a frontend-only, offline-ready educational disaster preparedness and emergency response simulation platform built with React, Vite, Tailwind CSS, Chart.js, and jsPDF.

## Key Features

- **Overview Dashboard**: Live summary cards, risk distribution & trend charts, resource snapshot, and quick actions.
- **Flood Risk Simulator**: Weighted scoring model (0–100) with contribution breakdown, exposure estimates, and resource demand.
- **Earthquake Impact Simulator**: Simplified seismic impact scoring, building vulnerability distribution, and side-by-side configuration pinning.
- **Resource Allocation Center**: Deterministic priority-based allocation preventing negative stock, with shortage and fulfillment analytics.
- **Interactive Evacuation Planner**: Offline SVG town grid ("Riverdale Sector") using Dijkstra's shortest-path algorithm with road blocking and alternative routes.
- **Emergency Checklist Center**: Disaster-specific checklists (Flood, Earthquake, Cyclone, Fire, General) persisted in LocalStorage.
- **Emergency Kit Planner**: Household supply calculator with completion tracking and print support.
- **Risk Analytics & Scenario Comparison**: Dynamic Chart.js visualizations and side-by-side scenario comparison.
- **Simulation History & Reports Center**: Search, filter, duplicate, delete scenarios, and export structured PDF reports via jsPDF.

## Technology Stack

- **Frontend**: React 19, JavaScript (ES6+), Vite, Tailwind CSS v4, React Router DOM
- **Charts & Icons**: Chart.js, React Chart.js 2, Lucide React
- **Reports**: jsPDF, jsPDF-AutoTable
- **Storage**: Browser LocalStorage (no backend or database required)

## Local Setup

```bash
npm install
npm run dev
```

## Production Build & Vercel Deployment

```bash
npm run build
```

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com) (Hobby plan).
3. Framework Preset: **Vite** | Build Command: `npm run build` | Output Directory: `dist`.
4. `vercel.json` is included for SPA routing fallback.

## Educational Disclaimer

All risk scores, thresholds, resource estimates, and evacuation routes in CrisisOps AI are illustrative rule-based educational models. They do not use live government telemetry or trained ML models and must not be used as official emergency warnings.
