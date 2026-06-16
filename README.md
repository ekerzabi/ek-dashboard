# EPCAL Learning Analytics Dashboard

A researcher-facing data dashboard for exploring complex skills from multi-source educational data. Built to support analysis of Social-Emotional Learning (SEL) in collaborative, hybrid learning environments.

This project is funded by a grant from the U.S. Department of Education, Office of Elementary and Secondary Education (OESE), Education Innovation Research program.

## Overview

The dashboard provides interactive visualization and statistical analysis tools for researchers working with SEL data, including student/teacher ratings (SSIS-CIP, ACES), lesson-level behavioral trace data (chat logs, screen time, response latency), and socio-semantic network analysis of student discourse.

### Features

- **Logic Model** — Expandable hierarchy of SEL constructs (Engagement, Collaboration, SEL Skills) with measurable indicators
- **Dashboard Overview** — SSIS-CIP correlation analysis (6 constructs), ACES teacher-vs-student scatter plots with Kendall's tau-b significance testing, Mahalanobis outlier detection, unit progress tracking, and CSV export
- **Statistical Insights** — Automated scanning for significant correlations, outlier students, and demographic group differences (gender, teacher) with actionable suggestions
- **Correlation Explorer** — Flexible side-by-side panels where researchers select any two numeric variables (SEL ratings or logfile metrics) for comparison, with regression lines, Pearson r, and demographic color coding
- **Socio-Semantic Network Analysis (SSNA)** — Interactive force-directed graph showing student interaction networks connected through shared semantic concepts, with density, connectedness, and degree metrics
- **Student Drill-Down** — Individual student profiles with SEL radar charts, ACES score breakdowns, lesson effort by unit, and chat transcript with SEL indicator coding
- **Chat Logs Viewer** — Grouped chat transcripts with real-time indicator detection for reasoning, social interaction, language quality, engagement, and SEL skills

### Data

The dashboard uses synthetic data generated at runtime to simulate a realistic multi-source dataset:
- 60 students across 4 teachers
- SEL ratings on 6 SSIS-CIP constructs (teacher and student, 0-12 scale) and ACES composites
- 36 lessons (12 units x 3 lessons) of logfile data per student (reasoning, language quality, engagement metrics)
- Chat messages with SEL tier coding (collaboration, reasoning, engagement indicators)

## Getting Started

### Step 1: Install Node.js

Node.js is the runtime environment needed to build and run this project. It comes bundled with `npm` (Node Package Manager), which handles installing the project's dependencies.

1. Go to [https://nodejs.org](https://nodejs.org)
2. Download the **LTS** (Long Term Support) version — this is the recommended, stable release
3. Run the installer and follow the prompts (the default settings are fine)
4. To verify the installation, open a terminal (Command Prompt on Windows, Terminal on Mac/Linux) and run:

```bash
node --version
npm --version
```

Both commands should print a version number (e.g., `v20.18.0` and `11.4.1`). If you see "command not found", restart your terminal and try again.

### Step 2: Download the Project

If you received this project as a `.zip` file, extract it to a folder on your computer.

If you are cloning from a Git repository:

```bash
git clone <repository-url>
cd DashboardDesign
```

### Step 3: Install Dependencies

Open a terminal, navigate to the project folder, and run:

```bash
npm install
```

This reads the `package.json` file and downloads all the libraries the project needs (React, charting libraries, etc.) into a `node_modules` folder. This may take a minute or two the first time. You only need to do this once, unless `package.json` changes.

### Step 4: Run the Dashboard

#### Option A: Development Mode (recommended for everyday use)

```bash
npm run dev
```

This starts a local development server. Open your browser and go to [http://localhost:3000](http://localhost:3000). The page will automatically reload if you make changes to the code.

To stop the server, press `Ctrl+C` in the terminal.

#### Option B: Production Build (for sharing or deployment)

```bash
npm run build
```

This creates an optimized version of the dashboard in the `build/` folder. To view it locally, run:

```bash
npx serve build
```

This serves the build on [http://localhost:3000](http://localhost:3000) (or the next available port). `npx http-server build` also works. Both are zero-config — no web server setup (like nginx) is needed.

### Troubleshooting

- **"command not found" for `node` or `npm`**: Make sure Node.js is installed (Step 1) and restart your terminal.
- **`npm install` fails**: Check your internet connection. If you are behind a corporate proxy, you may need to configure npm's proxy settings.
- **Port 3000 is already in use**: Another application is using that port. Either close it, or Vite will automatically pick the next available port and print the URL in the terminal.

## Tech Stack

- React 18 + TypeScript
- Vite 6
- Tailwind CSS 4 with shadcn/ui (Radix primitives)
- Recharts (scatter plots, bar charts, radar charts, line charts)
- react-force-graph-2d (SSNA network visualization)

## Project Structure

```
src/
  App.tsx                              # Root layout with 5-tab navigation
  components/
    dashboard-overview.tsx             # SSIS-CIP/ACES correlations, unit progress
    correlation-explorer.tsx           # Flexible side-by-side variable comparison
    statistical-insights.tsx           # Automated statistical alerts
    network-analysis.tsx               # SSNA force-directed graph
    student-drill-down.tsx             # Individual student profile view
    construct-details.tsx              # Per-student SEL construct breakdown
    chat-logs-viewer.tsx               # Chat transcripts with indicator badges
    logic-model.tsx                    # Hierarchical construct visualization
    dashboard-header.tsx               # Dashboard title and metadata
    ui/                                # shadcn/ui component library
  data/
    student-data.ts                    # Synthetic student SEL ratings
    logfile-data.ts                    # Per-lesson behavioral metrics
    chat-data.ts                       # Chat messages with SEL coding
    chat-logs.ts                       # Grouped chat logs with analytics
  utils/
    analytics-processor.ts             # Chat analytics aggregation
docs/
  CSCL_DashboardDesign_ToolsDemos_2026.pdf   # Research paper
  EPCAL LA Dashboard Prototype/              # Original Figma-exported prototype
```

## References

- Bakharia, A., et al. (2020). Conceptual framework linking learning design with learning analytics. *Journal of Learning Analytics*, 7(2), 1-20.
- De Liddo, A., et al. (2011). Discourse-centric learning analytics. *LAK '11*.
- Franconeri, S. L., et al. (2021). The science of visual data communication: What works. *Psychological Science in the Public Interest*, 22(3), 110-161.
- Goodyear, P. (2020). Design and co-configuration for hybrid learning. *British Journal of Educational Technology*, 51(4), 1054-1070.
