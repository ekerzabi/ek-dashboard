import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { useMemo } from "react";
import { studentData, StudentData } from "../data/student-data";
import { getLogfileData, LogfileData } from "../data/logfile-data";
import { AlertTriangle, TrendingUp, TrendingDown, Users, Target } from "lucide-react";

// ── Statistics Helpers ──

function mean(values: number[]): number {
  return values.reduce((s, v) => s + v, 0) / values.length;
}

function stdDev(values: number[]): number {
  const m = mean(values);
  return Math.sqrt(values.reduce((s, v) => s + (v - m) ** 2, 0) / values.length);
}

function standardNormalCDF(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z / 2);
  const prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - prob : prob;
}

function pearsonR(xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n < 3) return 0;
  const mx = mean(xs), my = mean(ys);
  let ssXY = 0, ssXX = 0, ssYY = 0;
  for (let i = 0; i < n; i++) {
    ssXY += (xs[i] - mx) * (ys[i] - my);
    ssXX += (xs[i] - mx) ** 2;
    ssYY += (ys[i] - my) ** 2;
  }
  return ssXX === 0 || ssYY === 0 ? 0 : ssXY / Math.sqrt(ssXX * ssYY);
}

function tTestTwoSample(group1: number[], group2: number[]): { t: number; p: number; diff: number } {
  const n1 = group1.length, n2 = group2.length;
  if (n1 < 2 || n2 < 2) return { t: 0, p: 1, diff: 0 };
  const m1 = mean(group1), m2 = mean(group2);
  const s1 = group1.reduce((s, v) => s + (v - m1) ** 2, 0) / (n1 - 1);
  const s2 = group2.reduce((s, v) => s + (v - m2) ** 2, 0) / (n2 - 1);
  const se = Math.sqrt(s1 / n1 + s2 / n2);
  if (se === 0) return { t: 0, p: 1, diff: m1 - m2 };
  const t = (m1 - m2) / se;
  // Approximate p-value using normal distribution (adequate for n > 30)
  const p = 2 * (1 - standardNormalCDF(Math.abs(t)));
  return { t: Math.round(t * 100) / 100, p: Math.round(p * 10000) / 10000, diff: Math.round((m1 - m2) * 100) / 100 };
}

// ── Insight Types ──

interface Insight {
  id: string;
  type: 'outlier' | 'correlation' | 'group-difference' | 'suggestion';
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  detail: string;
}

// ── Insight Generation ──

function generateInsights(students: StudentData[], logfiles: LogfileData[]): Insight[] {
  const insights: Insight[] = [];

  // 1. Find outlier students (> 2 SD on any ACES composite)
  const tAces = students.map(s => s.pre_t_totalaces);
  const sAces = students.map(s => s.pre_s_totalaces);
  const tMean = mean(tAces), tSD = stdDev(tAces);
  const sMean = mean(sAces), sSD = stdDev(sAces);

  students.forEach(s => {
    const tZ = Math.abs((s.pre_t_totalaces - tMean) / (tSD || 1));
    const sZ = Math.abs((s.pre_s_totalaces - sMean) / (sSD || 1));
    if (tZ > 2 || sZ > 2) {
      const which = tZ > sZ ? 'Teacher ACES' : 'Student ACES';
      const val = tZ > sZ ? s.pre_t_totalaces : s.pre_s_totalaces;
      const zScore = Math.max(tZ, sZ).toFixed(2);
      insights.push({
        id: `outlier-${s.student_id}`,
        type: 'outlier',
        severity: Math.max(tZ, sZ) > 2.5 ? 'high' : 'medium',
        title: `Outlier: ${s.student_id}`,
        description: `${which} score of ${val} is ${zScore} SD from the mean`,
        detail: `${s.student_id} (${s.gender}, ${s.teacher_id}): Teacher ACES = ${s.pre_t_totalaces}, Student ACES = ${s.pre_s_totalaces}`,
      });
    }
  });

  // 2. Scan pairwise correlations between SEL constructs
  const constructPairs: Array<{ label: string; xKey: keyof StudentData; yKey: keyof StudentData }> = [
    { label: 'Teacher Self-Aware vs Student Self-Aware', xKey: 'pre_t_selfaware', yKey: 'pre_s_selfaware' },
    { label: 'Teacher Self-Manage vs Student Self-Manage', xKey: 'pre_t_selfmanage', yKey: 'pre_s_selfmanage' },
    { label: 'Teacher Social vs Student Social', xKey: 'pre_t_social', yKey: 'pre_s_social' },
    { label: 'Teacher Relationship vs Student Relationship', xKey: 'pre_t_relationship', yKey: 'pre_s_relationship' },
    { label: 'Teacher Responsible vs Student Responsible', xKey: 'pre_t_responsible', yKey: 'pre_s_responsible' },
    { label: 'Teacher Academic vs Student Academic', xKey: 'pre_t_academic', yKey: 'pre_s_academic' },
    { label: 'Teacher ACES vs Behavior', xKey: 'pre_t_totalaces', yKey: 'behavior' },
    { label: 'Student ACES vs Behavior', xKey: 'pre_s_totalaces', yKey: 'behavior' },
  ];

  // Also add cross-source correlations using aggregated logfile data
  const studentLogAggs = new Map<string, { avgQuestion: number; avgWords: number; avgContent: number }>();
  const studentIds = new Set(students.map(s => s.student_id));
  for (const sid of studentIds) {
    const rows = logfiles.filter(l => l.student_id === sid);
    if (rows.length === 0) continue;
    studentLogAggs.set(sid, {
      avgQuestion: mean(rows.map(r => r.m_question)),
      avgWords: mean(rows.map(r => r.m_words)),
      avgContent: mean(rows.map(r => r.m_content_mention)),
    });
  }

  for (const pair of constructPairs) {
    const xs = students.map(s => s[pair.xKey] as number);
    const ys = students.map(s => s[pair.yKey] as number);
    const r = pearsonR(xs, ys);
    const absR = Math.abs(r);
    if (absR > 0.3) {
      const strength = absR >= 0.7 ? 'strong' : absR >= 0.5 ? 'moderate-to-strong' : 'moderate';
      insights.push({
        id: `corr-${pair.xKey}-${pair.yKey}`,
        type: 'correlation',
        severity: absR >= 0.5 ? 'high' : 'medium',
        title: `${strength} correlation: ${pair.label}`,
        description: `Pearson r = ${r.toFixed(3)} — ${r > 0 ? 'positive' : 'negative'} ${strength} association`,
        detail: `Use the Correlation Explorer to visualize this relationship and check for subgroup patterns.`,
      });
    }
  }

  // Cross-source: ACES vs logfile metrics
  const studentsWithLogs = students.filter(s => studentLogAggs.has(s.student_id));
  if (studentsWithLogs.length > 10) {
    const crossPairs = [
      { label: 'Student ACES vs Avg Question Freq', acesKey: 'pre_s_totalaces' as keyof StudentData, logKey: 'avgQuestion' as const },
      { label: 'Student ACES vs Avg Words', acesKey: 'pre_s_totalaces' as keyof StudentData, logKey: 'avgWords' as const },
      { label: 'Teacher ACES vs Avg Content Mentions', acesKey: 'pre_t_totalaces' as keyof StudentData, logKey: 'avgContent' as const },
    ];
    for (const cp of crossPairs) {
      const xs = studentsWithLogs.map(s => s[cp.acesKey] as number);
      const ys = studentsWithLogs.map(s => studentLogAggs.get(s.student_id)![cp.logKey]);
      const r = pearsonR(xs, ys);
      if (Math.abs(r) > 0.2) {
        insights.push({
          id: `cross-${cp.acesKey}-${cp.logKey}`,
          type: 'correlation',
          severity: Math.abs(r) >= 0.4 ? 'high' : 'low',
          title: `Cross-source: ${cp.label}`,
          description: `r = ${r.toFixed(3)} — linking SEL ratings to behavioral trace data`,
          detail: `This cross-source correlation suggests ${r > 0 ? 'higher' : 'lower'} ACES scores are associated with ${r > 0 ? 'more' : 'less'} ${cp.logKey === 'avgQuestion' ? 'questioning' : cp.logKey === 'avgWords' ? 'verbal participation' : 'content engagement'}.`,
        });
      }
    }
  }

  // 3. Gender differences
  const maleStudents = students.filter(s => s.gender === 'Male');
  const femaleStudents = students.filter(s => s.gender === 'Female');

  const genderTests: Array<{ label: string; key: keyof StudentData }> = [
    { label: 'Teacher ACES', key: 'pre_t_totalaces' },
    { label: 'Student ACES', key: 'pre_s_totalaces' },
    { label: 'Teacher Self-Awareness', key: 'pre_t_selfaware' },
    { label: 'Student Self-Awareness', key: 'pre_s_selfaware' },
    { label: 'Behavior', key: 'behavior' },
  ];

  for (const test of genderTests) {
    const maleVals = maleStudents.map(s => s[test.key] as number);
    const femaleVals = femaleStudents.map(s => s[test.key] as number);
    const result = tTestTwoSample(maleVals, femaleVals);
    if (result.p < 0.05) {
      const higher = result.diff > 0 ? 'Males' : 'Females';
      insights.push({
        id: `gender-${test.key}`,
        type: 'group-difference',
        severity: result.p < 0.01 ? 'high' : 'medium',
        title: `Gender difference: ${test.label}`,
        description: `${higher} score higher by ${Math.abs(result.diff).toFixed(1)} (p = ${result.p < 0.0001 ? '< .0001' : result.p})`,
        detail: `Male mean: ${mean(maleVals).toFixed(1)}, Female mean: ${mean(femaleVals).toFixed(1)}, t = ${result.t}`,
      });
    }
  }

  // 4. Teacher differences (check if any teacher's students differ significantly)
  const teacherIds = [...new Set(students.map(s => s.teacher_id))];
  if (teacherIds.length >= 2) {
    for (let i = 0; i < teacherIds.length; i++) {
      for (let j = i + 1; j < teacherIds.length; j++) {
        const g1 = students.filter(s => s.teacher_id === teacherIds[i]).map(s => s.pre_t_totalaces);
        const g2 = students.filter(s => s.teacher_id === teacherIds[j]).map(s => s.pre_t_totalaces);
        const result = tTestTwoSample(g1, g2);
        if (result.p < 0.05) {
          insights.push({
            id: `teacher-${teacherIds[i]}-${teacherIds[j]}`,
            type: 'group-difference',
            severity: result.p < 0.01 ? 'high' : 'medium',
            title: `Teacher difference: ${teacherIds[i]} vs ${teacherIds[j]}`,
            description: `Teacher ACES means differ by ${Math.abs(result.diff).toFixed(1)} (p = ${result.p < 0.0001 ? '< .0001' : result.p})`,
            detail: `${teacherIds[i]} mean: ${mean(g1).toFixed(1)}, ${teacherIds[j]} mean: ${mean(g2).toFixed(1)}. Consider filtering to each teacher in the Correlation Explorer.`,
          });
        }
      }
    }
  }

  // 5. Exploration suggestions
  insights.push({
    id: 'suggest-cross-source',
    type: 'suggestion',
    severity: 'low',
    title: 'Try cross-source exploration',
    description: 'Compare SEL ratings with logfile behavioral metrics in the Correlation Explorer',
    detail: 'Select a Teacher/Student rating on one axis and a logfile metric (e.g., Avg Question Frequency) on the other to discover cross-source associations.',
  });

  if (insights.filter(i => i.type === 'outlier').length > 0) {
    insights.push({
      id: 'suggest-outlier-drill',
      type: 'suggestion',
      severity: 'low',
      title: 'Investigate flagged outliers',
      description: 'Use the Student Profile tab to drill into outlier students',
      detail: 'Outlier students may reveal measurement error, unique circumstances, or genuinely exceptional performance. Check their logfile and chat data for context.',
    });
  }

  // Sort: high severity first, then by type
  const severityOrder = { high: 0, medium: 1, low: 2 };
  const typeOrder = { outlier: 0, 'group-difference': 1, correlation: 2, suggestion: 3 };
  insights.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity] || typeOrder[a.type] - typeOrder[b.type]);

  return insights;
}

// ── Component ──

const typeIcons = {
  outlier: AlertTriangle,
  correlation: TrendingUp,
  'group-difference': Users,
  suggestion: Target,
};

const typeBadgeColors = {
  outlier: 'bg-red-100 text-red-800',
  correlation: 'bg-blue-100 text-blue-800',
  'group-difference': 'bg-purple-100 text-purple-800',
  suggestion: 'bg-green-100 text-green-800',
};

const severityBorder = {
  high: 'border-l-red-500',
  medium: 'border-l-yellow-500',
  low: 'border-l-gray-300',
};

export function StatisticalInsights() {
  const logfiles = useMemo(() => getLogfileData(), []);
  const insights = useMemo(() => generateInsights(studentData, logfiles), [logfiles]);

  const counts = useMemo(() => ({
    outliers: insights.filter(i => i.type === 'outlier').length,
    correlations: insights.filter(i => i.type === 'correlation').length,
    groupDiffs: insights.filter(i => i.type === 'group-difference').length,
    suggestions: insights.filter(i => i.type === 'suggestion').length,
  }), [insights]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Statistical Insights
        </CardTitle>
        <CardDescription>
          Automated analysis scanning {studentData.length} students for significant patterns, outliers, and group differences
        </CardDescription>
        <div className="flex gap-2 mt-2">
          <Badge variant="outline" className="text-red-700">{counts.outliers} outliers</Badge>
          <Badge variant="outline" className="text-blue-700">{counts.correlations} correlations</Badge>
          <Badge variant="outline" className="text-purple-700">{counts.groupDiffs} group differences</Badge>
          <Badge variant="outline" className="text-green-700">{counts.suggestions} suggestions</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
          {insights.map(insight => {
            const Icon = typeIcons[insight.type];
            return (
              <div
                key={insight.id}
                className={`border-l-4 ${severityBorder[insight.severity]} bg-card rounded-r-lg p-3 shadow-sm`}
              >
                <div className="flex items-start gap-2">
                  <Icon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{insight.title}</span>
                      <Badge className={`text-[10px] px-1.5 py-0 ${typeBadgeColors[insight.type]}`}>
                        {insight.type === 'group-difference' ? 'group diff' : insight.type}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{insight.description}</p>
                    <p className="text-xs text-muted-foreground mt-1 italic">{insight.detail}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
