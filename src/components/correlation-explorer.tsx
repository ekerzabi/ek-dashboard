import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tooltip as TooltipUI, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Button } from "./ui/button";
import { Download, ArrowLeftRight } from "lucide-react";
import { useState, useMemo } from "react";
import { studentData, StudentData, getTeacherIds } from "../data/student-data";
import { getLogfileData, LogfileData } from "../data/logfile-data";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

// ── Statistics ──

function calculateKendallTau(data: Array<{ x: number; y: number }>): {
  tau: number; z: number; p: number; n: number;
} {
  const n = data.length;
  if (n < 2) return { tau: 0, z: 0, p: 1, n };

  let concordant = 0, discordant = 0, tiesX = 0, tiesY = 0;
  for (let i = 0; i < n - 1; i++) {
    for (let j = i + 1; j < n; j++) {
      const dx = data[j].x - data[i].x;
      const dy = data[j].y - data[i].y;
      if (dx > 0 && dy > 0) concordant++;
      else if (dx < 0 && dy < 0) concordant++;
      else if (dx > 0 && dy < 0) discordant++;
      else if (dx < 0 && dy > 0) discordant++;
      else if (dx === 0 && dy !== 0) tiesX++;
      else if (dy === 0 && dx !== 0) tiesY++;
    }
  }
  const n0 = (n * (n - 1)) / 2;
  const denom = Math.sqrt((n0 - tiesX) * (n0 - tiesY));
  const tau = denom === 0 ? 0 : (concordant - discordant) / denom;
  const variance = (2 * (2 * n + 5)) / (9 * n * (n - 1));
  const z = tau / Math.sqrt(variance);
  const p = 2 * (1 - standardNormalCDF(Math.abs(z)));
  return { tau: Math.round(tau * 1000) / 1000, z: Math.round(z * 100) / 100, p: Math.round(p * 10000) / 10000, n };
}

function calculatePearsonR(data: Array<{ x: number; y: number }>): { r: number; slope: number; intercept: number } {
  const n = data.length;
  if (n < 2) return { r: 0, slope: 0, intercept: 0 };
  const sumX = data.reduce((s, d) => s + d.x, 0);
  const sumY = data.reduce((s, d) => s + d.y, 0);
  const meanX = sumX / n;
  const meanY = sumY / n;
  let ssXY = 0, ssXX = 0, ssYY = 0;
  for (const d of data) {
    ssXY += (d.x - meanX) * (d.y - meanY);
    ssXX += (d.x - meanX) ** 2;
    ssYY += (d.y - meanY) ** 2;
  }
  const r = ssXX === 0 || ssYY === 0 ? 0 : ssXY / Math.sqrt(ssXX * ssYY);
  const slope = ssXX === 0 ? 0 : ssXY / ssXX;
  const intercept = meanY - slope * meanX;
  return { r: Math.round(r * 1000) / 1000, slope, intercept };
}

function standardNormalCDF(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z / 2);
  const prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - prob : prob;
}

function detectOutliers(data: Array<{ x: number; y: number }>): boolean[] {
  const n = data.length;
  if (n < 3) return new Array(n).fill(false);
  const meanX = data.reduce((s, d) => s + d.x, 0) / n;
  const meanY = data.reduce((s, d) => s + d.y, 0) / n;
  let varX = 0, varY = 0, covarXY = 0;
  for (const point of data) {
    const dx = point.x - meanX, dy = point.y - meanY;
    varX += dx * dx; varY += dy * dy; covarXY += dx * dy;
  }
  varX /= n; varY /= n; covarXY /= n;
  const corr = varX === 0 || varY === 0 ? 0 : covarXY / (Math.sqrt(varX) * Math.sqrt(varY));
  const corrSq = corr * corr;
  if (corrSq >= 1) return new Array(n).fill(false);
  const threshold = Math.sqrt(5.99);
  return data.map(point => {
    const dx = (point.x - meanX) / Math.sqrt(varX || 1);
    const dy = (point.y - meanY) / Math.sqrt(varY || 1);
    const dist = Math.sqrt((dx * dx + dy * dy - 2 * corr * dx * dy) / (1 - corrSq));
    return dist > threshold;
  });
}

function interpretCorrelation(tau: number, p: number): string {
  const absTau = Math.abs(tau);
  const dir = tau >= 0 ? "positive" : "negative";
  const strength = absTau >= 0.71 ? "very strong" : absTau >= 0.51 ? "strong" : absTau >= 0.31 ? "moderate" : absTau >= 0.11 ? "weak" : "negligible";
  const sig = p < 0.05 ? "is" : "is not";
  const pStr = p < 0.0001 ? "p < .0001" : `p = ${p}`;
  return `Kendall's τ-b = ${tau}, a ${dir} ${strength} relationship that ${sig} significant (${pStr}).`;
}

// ── Variable Definitions ──

interface VariableDef {
  key: string;
  label: string;
  category: string;
  getValue: (studentId: string, students: StudentData[], logfiles: LogfileData[]) => number | null;
}

function buildVariables(): VariableDef[] {
  const studentFields: Array<{ key: keyof StudentData; label: string }> = [
    { key: 'pre_t_selfaware', label: 'Teacher: Self-Awareness' },
    { key: 'pre_t_selfmanage', label: 'Teacher: Self-Management' },
    { key: 'pre_t_social', label: 'Teacher: Social Awareness' },
    { key: 'pre_t_relationship', label: 'Teacher: Relationship Skills' },
    { key: 'pre_t_responsible', label: 'Teacher: Responsible Decision' },
    { key: 'pre_t_academic', label: 'Teacher: Academic' },
    { key: 'pre_t_engagement', label: 'Teacher: Engagement' },
    { key: 'pre_t_motivation', label: 'Teacher: Motivation' },
    { key: 'pre_s_selfaware', label: 'Student: Self-Awareness' },
    { key: 'pre_s_selfmanage', label: 'Student: Self-Management' },
    { key: 'pre_s_social', label: 'Student: Social Awareness' },
    { key: 'pre_s_relationship', label: 'Student: Relationship Skills' },
    { key: 'pre_s_responsible', label: 'Student: Responsible Decision' },
    { key: 'pre_s_academic', label: 'Student: Academic' },
    { key: 'pre_s_engagement', label: 'Student: Engagement' },
    { key: 'pre_s_motivation', label: 'Student: Motivation' },
    { key: 'pre_t_totalaces', label: 'Teacher: Total ACES' },
    { key: 'pre_s_totalaces', label: 'Student: Total ACES' },
    { key: 'pre_t_skills', label: 'Teacher: ACES Skills' },
    { key: 'pre_s_skills', label: 'Student: ACES Skills' },
    { key: 'pre_t_enable', label: 'Teacher: ACES Enable' },
    { key: 'pre_s_enable', label: 'Student: ACES Enable' },
    { key: 'behavior', label: 'Behavior (reverse coded)' },
  ];

  const logfileAggFields: Array<{ key: keyof LogfileData; label: string }> = [
    { key: 'm_question', label: 'Avg Question Frequency' },
    { key: 'm_connect', label: 'Avg Logical Connection Freq' },
    { key: 'm_epistemic', label: 'Avg Epistemic Instance Freq' },
    { key: 'm_chat', label: 'Avg Chats per Lesson' },
    { key: 'm_words', label: 'Avg Words per Lesson' },
    { key: 'm_content_mention', label: 'Avg Content Mentions' },
    { key: 'm_gibber', label: 'Avg Gibberish per Lesson' },
  ];

  const vars: VariableDef[] = [];

  for (const f of studentFields) {
    vars.push({
      key: `student.${f.key}`,
      label: f.label,
      category: 'SEL Ratings',
      getValue: (sid, students) => {
        const s = students.find(st => st.student_id === sid);
        return s ? (s[f.key] as number) : null;
      },
    });
  }

  for (const f of logfileAggFields) {
    vars.push({
      key: `logfile.${f.key}`,
      label: f.label,
      category: 'Logfile Metrics',
      getValue: (sid, _students, logfiles) => {
        const rows = logfiles.filter(l => l.student_id === sid);
        if (rows.length === 0) return null;
        const sum = rows.reduce((s, r) => s + (r[f.key] as number), 0);
        return Math.round((sum / rows.length) * 100) / 100;
      },
    });
  }

  return vars;
}

const ALL_VARIABLES = buildVariables();

// ── Color Palettes ──

type ColorByField = 'none' | 'gender' | 'teacher' | 'treatment';

const GENDER_COLORS: Record<string, string> = {
  Male: '#FF5F05',
  Female: '#13294B',
  Mixed: '#228B22',
};

const TEACHER_COLORS: Record<string, string> = {
  T001: '#1f77b4',
  T002: '#ff7f0e',
  T003: '#2ca02c',
  T004: '#d62728',
};

const TREATMENT_COLORS: Record<string, string> = {
  Treatment: '#7c3aed',
  Control: '#10b981',
  Unknown: '#9ca3af',
};

function getColor(student: StudentData, colorBy: ColorByField): string {
  if (colorBy === 'gender') return GENDER_COLORS[student.gender] || '#888';
  if (colorBy === 'teacher') return TEACHER_COLORS[student.teacher_id] || '#888';
  if (colorBy === 'treatment') {
    // Prefer an explicit treatment field if present
    const anyStudent = student as any;
    const treat = anyStudent.treatment || anyStudent.groupAssignment || (() => {
      // derive from numeric part of student_id: even -> Treatment, odd -> Control
      const m = (student.student_id || '').match(/(\d+)$/);
      const n = m ? parseInt(m[1], 10) : NaN;
      return Number.isFinite(n) ? (n % 2 === 0 ? 'Treatment' : 'Control') : 'Unknown';
    })();
    return TREATMENT_COLORS[(treat as string)] || '#888';
  }
  return '#888';
}

// ── Custom Tooltip ──

const ScatterTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-popover border border-border rounded-md p-3 shadow-lg text-xs">
      <p className="mb-1"><strong>Student(s):</strong> {d.studentId}</p>
      <p><strong>X:</strong> {d.x?.toFixed(2)}</p>
      <p><strong>Y:</strong> {d.y?.toFixed(2)}</p>
      <p><strong>Count:</strong> {d.count}</p>
      <p><strong>{d.colorLabel}</strong></p>
      {d.isOutlier && <p className="mt-1 text-red-500 font-semibold">Statistical Outlier</p>}
    </div>
  );
};

// ── Single Panel ──

interface PanelConfig {
  xVar: string;
  yVar: string;
}

interface RegressionStatsRow {
  xVar: string;
  yVar: string;
  xLabel: string;
  yLabel: string;
  r: number;
  slope: number;
  intercept: number;
  tau: number;
  p: number;
  n: number;
  savedAt: string;
}

function SingleCorrelationPanel({
  xVar, yVar, students, logfiles, colorBy, onSave,
}: {
  xVar: string; yVar: string; students: StudentData[]; logfiles: LogfileData[]; colorBy: ColorByField; onSave: (row: RegressionStatsRow) => void;
}) {
  const xDef = ALL_VARIABLES.find(v => v.key === xVar);
  const yDef = ALL_VARIABLES.find(v => v.key === yVar);

  const chartData = useMemo(() => {
    if (!xDef || !yDef) return { points: [], stats: { tau: 0, z: 0, p: 1, n: 0 }, pearson: { r: 0, slope: 0, intercept: 0 } };

    const rawPoints: Array<{ x: number; y: number; studentId: string; color: string; colorLabel: string }> = [];
    for (const s of students) {
      const x = xDef.getValue(s.student_id, students, logfiles);
      const y = yDef.getValue(s.student_id, students, logfiles);
      if (x == null || y == null) continue;
      const col = getColor(s, colorBy);
      rawPoints.push({ x, y, studentId: s.student_id, color: col, colorLabel: colorBy === 'gender' ? s.gender : s.teacher_id });
    }

    // Group by coordinate for overlap detection
    const coordMap = new Map<string, typeof rawPoints>();
    for (const pt of rawPoints) {
      const key = `${pt.x},${pt.y}`;
      if (!coordMap.has(key)) coordMap.set(key, []);
      coordMap.get(key)!.push(pt);
    }

    const outlierFlags = detectOutliers(rawPoints.map(p => ({ x: p.x, y: p.y })));

    // Build unique points
    const seen = new Set<string>();
    const points = rawPoints.map((pt, i) => {
      const key = `${pt.x},${pt.y}`;
      if (seen.has(key)) return null;
      seen.add(key);
      const group = coordMap.get(key)!;
      const colors = new Set(group.map(g => g.color));
      const isMixed = colors.size > 1;
      const isOutlier = group.some((_, gi) => {
        const idx = rawPoints.indexOf(group[gi]);
        return outlierFlags[idx];
      });
      return {
        x: pt.x,
        y: pt.y,
        studentId: group.map(g => g.studentId).join(', '),
        count: group.length,
        color: isMixed ? '#228B22' : group[0].color,
        colorLabel: isMixed ? 'Mixed' : group[0].colorLabel,
        isOutlier,
      };
    }).filter(Boolean);

    const xyPairs = rawPoints.map(p => ({ x: p.x, y: p.y }));
    const stats = calculateKendallTau(xyPairs);
    const pearson = calculatePearsonR(xyPairs);

    return { points, stats, pearson };
  }, [xVar, yVar, students, logfiles, colorBy, xDef, yDef]);

  if (!xDef || !yDef) {
    return <div className="flex items-center justify-center h-[300px] text-muted-foreground">Select variables for both axes</div>;
  }

  const { points, stats, pearson } = chartData;
  const allX = points.map((p: any) => p.x);
  const allY = points.map((p: any) => p.y);
  const minX = Math.min(...allX) - 1;
  const maxX = Math.max(...allX) + 1;
  const minY = Math.min(...allY) - 1;
  const maxY = Math.max(...allY) + 1;

  // Regression line endpoints
  const regY1 = pearson.slope * minX + pearson.intercept;
  const regY2 = pearson.slope * maxX + pearson.intercept;

  const saveStats = () => {
    onSave({
      xVar,
      yVar,
      xLabel: xDef.label,
      yLabel: yDef.label,
      r: pearson.r,
      slope: pearson.slope,
      intercept: pearson.intercept,
      tau: stats.tau,
      p: stats.p,
      n: stats.n,
      savedAt: new Date().toLocaleString(),
    });
  };

  return (
    <div className="space-y-3">
      <div className="w-full h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 10, left: 10, bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              type="number" dataKey="x"
              domain={[minX, maxX]}
              stroke="hsl(var(--foreground))"
              tick={{ fontSize: 11 }}
              label={{ value: xDef.label, position: 'insideBottom', offset: -10, fontSize: 11 }}
            />
            <YAxis
              type="number" dataKey="y"
              domain={[minY, maxY]}
              stroke="hsl(var(--foreground))"
              tick={{ fontSize: 11 }}
              label={{ value: yDef.label, angle: -90, position: 'insideLeft', fontSize: 11 }}
            />
            <Tooltip content={<ScatterTooltip />} cursor={{ strokeDasharray: '3 3' }} />
            <Scatter
              data={points}
              shape={(props: any) => {
                const { cx, cy, payload } = props;
                const size = 3 + (payload.count * 2);
                return (
                  <g>
                    <circle cx={cx} cy={cy} r={size} fill={payload.color} opacity={0.7} />
                    {payload.isOutlier && (
                      <circle cx={cx} cy={cy} r={size + 2} fill="none" stroke="#ef4444" strokeWidth={2} opacity={0.9} />
                    )}
                  </g>
                );
              }}
            />
            {/* Regression line */}
            <ReferenceLine
              segment={[{ x: minX, y: regY1 }, { x: maxX, y: regY2 }]}
              stroke="#6366f1" strokeWidth={2} strokeDasharray="6 3"
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <TooltipProvider>
          <TooltipUI>
            <TooltipTrigger asChild>
              <p className="text-xs text-muted-foreground cursor-help">
                τ-b = {stats.tau}, {stats.p < 0.0001 ? 'p < .0001' : `p = ${stats.p}`}, r = {pearson.r}, n = {stats.n}
              </p>
            </TooltipTrigger>
            <TooltipContent className="max-w-sm">
              <p>{interpretCorrelation(stats.tau, stats.p)}</p>
              <p className="mt-1">Pearson r = {pearson.r}, regression: y = {pearson.slope.toFixed(3)}x + {pearson.intercept.toFixed(3)}</p>
            </TooltipContent>
          </TooltipUI>
        </TooltipProvider>
        <Button size="sm" variant="outline" onClick={saveStats}>
          Save stats
        </Button>
      </div>
    </div>
  );
}

// ── Variable Selector ──

function VariableSelector({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const categories = [...new Set(ALL_VARIABLES.map(v => v.category))];
  return (
    <div className="space-y-1">
      <label className="text-xs text-muted-foreground">{label}</label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-full text-xs h-8">
          <SelectValue placeholder="Select variable" />
        </SelectTrigger>
        <SelectContent>
          {categories.map(cat => (
            <div key={cat}>
              <div className="px-2 py-1 text-xs font-semibold text-muted-foreground">{cat}</div>
              {ALL_VARIABLES.filter(v => v.category === cat).map(v => (
                <SelectItem key={v.key} value={v.key} className="text-xs">{v.label}</SelectItem>
              ))}
            </div>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

// ── Main Component ──

export function CorrelationExplorer() {
  const [colorBy, setColorBy] = useState<ColorByField>('none');
  const [selectedTeacher, setSelectedTeacher] = useState<string>('all');
  const [panel, setPanel] = useState<PanelConfig>({
    xVar: 'student.pre_t_selfaware',
    yVar: 'student.pre_s_selfaware',
  });
  const [savedStats, setSavedStats] = useState<RegressionStatsRow[]>([]);

  const logfiles = useMemo(() => getLogfileData(), []);
  const students = useMemo(() => studentData, []);
  const teacherIds = useMemo(() => getTeacherIds(), []);

  const filteredStudents = useMemo(() => {
    if (selectedTeacher === 'all') return students;
    return students.filter(s => s.teacher_id === selectedTeacher);
  }, [students, selectedTeacher]);

  const filteredStudentIds = useMemo(() => new Set(filteredStudents.map(s => s.student_id)), [filteredStudents]);

  const filteredLogfiles = useMemo(() => logfiles.filter(l => filteredStudentIds.has(l.student_id)), [logfiles, filteredStudentIds]);

  const downloadData = () => {
    const headers = ['student_id', 'teacher_id', 'gender', ...ALL_VARIABLES.map(v => v.label)];
    const rows = filteredStudents.map(s => {
      const vals = ALL_VARIABLES.map(v => v.getValue(s.student_id, filteredStudents, filteredLogfiles) ?? '');
      return [s.student_id, s.teacher_id, s.gender, ...vals].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `correlation-data-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveStats = (row: RegressionStatsRow) => {
    setSavedStats(prev => [row, ...prev]);
  };

  const downloadStatsCSV = () => {
    const headers = ['x_variable', 'y_variable', 'r', 'slope', 'intercept', 'tau', 'p', 'n', 'saved_at'];
    const rows = savedStats.map(row => [
      row.xLabel,
      row.yLabel,
      row.r.toFixed(3),
      row.slope.toFixed(3),
      row.intercept.toFixed(3),
      row.tau.toFixed(3),
      row.p.toFixed(4),
      row.n.toString(),
      row.savedAt,
    ].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `regression-stats-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearStats = () => {
    setSavedStats([]);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              <ArrowLeftRight className="h-5 w-5" />
              Correlation Explorer
            </CardTitle>
            <CardDescription>
              Select X and Y variables for the full participant set. The scatterplot shows a Pearson regression line and allows saving regression statistics to a table.
            </CardDescription>
          </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Select value={selectedTeacher} onValueChange={(v) => setSelectedTeacher(v)}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="All Teachers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Teachers</SelectItem>
                {teacherIds.map(id => <SelectItem key={id} value={id}>{id}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={colorBy} onValueChange={(v) => setColorBy(v as ColorByField)}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Color: None</SelectItem>
                <SelectItem value="gender">Color: Gender</SelectItem>
                <SelectItem value="teacher">Color: Teacher</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={downloadData}>
              <Download className="mr-2 h-4 w-4" /> Export dataset
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
            <div className="space-y-3 border rounded-lg p-4">
              <div className="grid grid-cols-2 gap-2">
                <VariableSelector label="X-Axis" value={panel.xVar} onChange={(v) => setPanel(p => ({ ...p, xVar: v }))} />
                <VariableSelector label="Y-Axis" value={panel.yVar} onChange={(v) => setPanel(p => ({ ...p, yVar: v }))} />
              </div>
              <SingleCorrelationPanel
                xVar={panel.xVar}
                yVar={panel.yVar}
                students={students}
                logfiles={logfiles}
                colorBy={colorBy}
                onSave={handleSaveStats}
              />
            </div>
            <div className="space-y-3 rounded-lg border bg-background p-4">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold">Current selection</h3>
                <p className="text-xs text-muted-foreground">X variable: {ALL_VARIABLES.find(v => v.key === panel.xVar)?.label}</p>
                <p className="text-xs text-muted-foreground">Y variable: {ALL_VARIABLES.find(v => v.key === panel.yVar)?.label}</p>
                <p className="text-xs text-muted-foreground">Participants: {students.length}</p>
              </div>
              <div className="rounded-lg border bg-muted p-3 text-sm text-muted-foreground">
                Use the Save button on the chart to add the regression summary to the table below.
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold">Saved regression statistics</h3>
                <p className="text-xs text-muted-foreground">Saved snapshots of correlation estimates and regression parameters.</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={downloadStatsCSV} disabled={savedStats.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Export stats
                </Button>
                <Button variant="outline" size="sm" onClick={clearStats} disabled={savedStats.length === 0}>
                  Clear stats
                </Button>
              </div>
            </div>
            <div className="overflow-x-auto rounded-lg border">
              <table className="min-w-full text-sm">
                <thead className="bg-muted text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2">X variable</th>
                    <th className="px-3 py-2">Y variable</th>
                    <th className="px-3 py-2">r</th>
                    <th className="px-3 py-2">slope</th>
                    <th className="px-3 py-2">intercept</th>
                    <th className="px-3 py-2">τ</th>
                    <th className="px-3 py-2">p</th>
                    <th className="px-3 py-2">n</th>
                    <th className="px-3 py-2">Saved</th>
                  </tr>
                </thead>
                <tbody>
                  {savedStats.length === 0 ? (
                    <tr>
                      <td className="px-3 py-4 text-xs text-muted-foreground" colSpan={9}>
                        No regression statistics saved yet. Click Save on the scatterplot.
                      </td>
                    </tr>
                  ) : (
                    savedStats.map((row, index) => (
                      <tr key={`${row.xVar}-${row.yVar}-${index}`} className={index % 2 === 0 ? 'bg-background' : 'bg-muted'}>
                        <td className="px-3 py-2">{row.xLabel}</td>
                        <td className="px-3 py-2">{row.yLabel}</td>
                        <td className="px-3 py-2">{row.r.toFixed(3)}</td>
                        <td className="px-3 py-2">{row.slope.toFixed(3)}</td>
                        <td className="px-3 py-2">{row.intercept.toFixed(3)}</td>
                        <td className="px-3 py-2">{row.tau.toFixed(3)}</td>
                        <td className="px-3 py-2">{row.p < 0.0001 ? '<.0001' : row.p.toFixed(4)}</td>
                        <td className="px-3 py-2">{row.n}</td>
                        <td className="px-3 py-2">{row.savedAt}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
