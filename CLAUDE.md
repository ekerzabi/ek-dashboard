# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Researcher-facing learning analytics dashboard for CSCL (Computer-Supported Collaborative Learning) complex skills analysis. Built from a Figma prototype, funded by U.S. Dept. of Education OESE/EIR grant.

## Build & Run

```bash
npm install
npm run dev     # starts dev server on http://localhost:3000
npm run build   # production build to build/
```

No backend server — all data is generated client-side in TypeScript.

## Tech Stack

- **React 18 + TypeScript** via Vite 6
- **Tailwind CSS 4** with shadcn/ui (Radix primitives)
- **Recharts** — scatter plots, bar charts, radar charts, line charts
- **react-force-graph-2d** — SSNA network graph (D3 force simulation)
- **lucide-react** — icons

## Architecture

The app is a single-page tabbed dashboard (`src/App.tsx`) with 5 tabs:

1. **Logic Model** — Hierarchical construct visualization (Engagement, Collaboration, SEL Skills)
2. **Dashboard** — Statistical Insights + SSIS-CIP correlations + ACES scatter plots + Unit Progress + Construct Details + Chat Logs
3. **Explorer** — Correlation Explorer: flexible side-by-side panels where user picks any x/y variable pair
4. **Network** — Socio-Semantic Network Analysis with force-directed graph, density/connectedness metrics
5. **Student** — Individual student drill-down with SEL radar, ACES, effort by unit, chat history

### Data Layer (`src/data/`)

All data is synthetically generated at module load time — no JSON files or API calls:

- `student-data.ts` — 60 students across 4 teachers with correlated SEL ratings (SSIS-CIP 0-12 scale, ACES composites)
- `logfile-data.ts` — Per-student per-lesson metrics: reasoning, language quality, engagement (12 units x 3 lessons)
- `chat-data.ts` — Chat messages with SEL tier1/tier2 coding (collaboration, reasoning, engagement indicators)
- `chat-logs.ts` — Grouped chat logs with analytics aggregation for the ChatLogsViewer

### Key Components

- `dashboard-overview.tsx` — Kendall's tau-b correlation with significance testing, Mahalanobis outlier detection, scatter plots with gender color coding, CSV export
- `correlation-explorer.tsx` — Flexible variable picker across SEL ratings AND logfile metrics, Pearson r + Kendall's tau-b, regression line, teacher/gender color toggle
- `statistical-insights.tsx` — Auto-scans all pairwise correlations, flags outliers (>2 SD), runs t-tests for gender/teacher group differences
- `network-analysis.tsx` — Force-directed graph, semantic word extraction with stop-word filtering, graph density/connectedness/avg degree metrics
- `student-drill-down.tsx` — Per-student modal/view with radar chart, ACES table, effort bars, chat transcript

### Statistics (implemented in components, not a shared util)

- **Kendall's tau-b** with tie correction, z-score, two-tailed p-value
- **Pearson r** with linear regression (slope, intercept)
- **Mahalanobis distance** for bivariate outlier detection (chi-square threshold at p=0.05)
- **Two-sample t-test** for group differences
- **Standard normal CDF** approximation for p-values

## Key Patterns

- Scatter plots use custom SVG shapes via Recharts `shape` prop for color coding and outlier circles
- The existing `dashboard-overview.tsx` has 6 hardcoded scatter plots with duplicated code — `correlation-explorer.tsx` is the refactored, flexible replacement
- Network analysis uses canvas rendering via `nodeCanvasObject` / `linkCanvasObject` callbacks
- Data filtering is done per-component with `useMemo` + local state (no global store)

## Research Context

- Paper: `docs/CSCL_DashboardDesign_ToolsDemos_2026.pdf`
- Original Figma prototype: `docs/EPCAL LA Dashboard Prototype/`
- The dashboard operationalizes SEL constructs from the SSIS-CIP and ACES instruments
- SSNA framework based on De Liddo et al. (2011) discourse-centric analytics
- Visual design follows Franconeri et al. (2021) best practices
