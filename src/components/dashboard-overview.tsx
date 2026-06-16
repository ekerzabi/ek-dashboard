import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tooltip as TooltipUI, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Button } from "./ui/button";
import { Download } from "lucide-react";
import { useState, useMemo } from "react";
import { studentData, getTeacherIds, getStudentsByTeacher, calculateMean, StudentData } from "../data/student-data";
import { getLogfileData, getUnitIds, LogfileData } from "../data/logfile-data";
import { LineChart, Line, ScatterChart, Scatter, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";

// Helper function to calculate Kendall's tau-b correlation with significance test
function calculateKendallTau(data: Array<{ x: number; y: number }>): {
  tau: number;
  z: number;
  p: number;
  n: number;
} {
  const n = data.length;
  
  if (n < 2) {
    return { tau: 0, z: 0, p: 1, n };
  }
  
  // Count concordant and discordant pairs, and ties
  let concordant = 0;
  let discordant = 0;
  let tiesX = 0;
  let tiesY = 0;
  let tiesBoth = 0;
  
  for (let i = 0; i < n - 1; i++) {
    for (let j = i + 1; j < n; j++) {
      const dx = data[j].x - data[i].x;
      const dy = data[j].y - data[i].y;
      
      if (dx > 0 && dy > 0) {
        concordant++;
      } else if (dx < 0 && dy < 0) {
        concordant++;
      } else if (dx > 0 && dy < 0) {
        discordant++;
      } else if (dx < 0 && dy > 0) {
        discordant++;
      } else if (dx === 0 && dy === 0) {
        tiesBoth++;
      } else if (dx === 0) {
        tiesX++;
      } else if (dy === 0) {
        tiesY++;
      }
    }
  }
  
  // Total number of pairs
  const n0 = (n * (n - 1)) / 2;
  
  // Calculate Kendall's tau-b (adjusts for ties in both variables)
  const denominator = Math.sqrt((n0 - tiesX) * (n0 - tiesY));
  const tau = denominator === 0 ? 0 : (concordant - discordant) / denominator;
  
  // Calculate z-score using normal approximation
  // Standard error for tau-b
  const variance = (2 * (2 * n + 5)) / (9 * n * (n - 1));
  const se = Math.sqrt(variance);
  const z = tau / se;
  
  // Calculate two-tailed p-value using standard normal distribution
  const p = 2 * (1 - standardNormalCDF(Math.abs(z)));
  
  return {
    tau: Math.round(tau * 1000) / 1000,
    z: Math.round(z * 100) / 100,
    p: Math.round(p * 10000) / 10000,
    n
  };
}

// Helper function to interpret correlation strength
function interpretCorrelation(tau: number, p: number): string {
  const absTau = Math.abs(tau);
  const direction = tau >= 0 ? "positive" : "negative";
  
  let strength: string;
  if (absTau >= 0.71) {
    strength = "very strong";
  } else if (absTau >= 0.51) {
    strength = "strong";
  } else if (absTau >= 0.31) {
    strength = "moderate";
  } else if (absTau >= 0.11) {
    strength = "weak";
  } else {
    strength = "very weak or negligible";
  }
  
  const significance = p < 0.05 ? "is" : "is not";
  const pDisplay = p < 0.0001 ? "p < .0001" : `p = ${p}`;
  
  return `Kendall's τ-b is ${tau}, indicating that the teacher and student ratings have a ${direction} ${strength} relationship that ${significance} significant at ${pDisplay}.`;
}

// Custom tooltip component for scatter plots
const CustomScatterTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-popover border border-border rounded-md p-3 shadow-lg text-xs">
        <p className="mb-1"><strong>Student(s):</strong> {data.name || data.studentId}</p>
        {data.teacherRating !== undefined && (
          <>
            <p><strong>Teacher Rating:</strong> {data.teacherRating}</p>
            <p><strong>Student Rating:</strong> {data.studentRating}</p>
          </>
        )}
        {data.teacherACES !== undefined && (
          <>
            <p><strong>Teacher ACES:</strong> {data.teacherACES}</p>
            <p><strong>Student ACES:</strong> {data.studentACES}</p>
          </>
        )}
        <p><strong>Count:</strong> {data.count} student{data.count > 1 ? 's' : ''}</p>
        <p><strong>Gender:</strong> {data.gender}</p>
        {data.isOutlier && (
          <p className="mt-2 text-red-500 font-semibold">⚠️ Statistical Outlier</p>
        )}
      </div>
    );
  }
  return null;
};

// Helper function to convert data to CSV and download
function downloadCSV(data: StudentData[], filename: string) {
  if (data.length === 0) return;
  
  // Get all keys from the first object
  const headers = Object.keys(data[0]);
  
  // Create CSV header row
  const csvHeaders = headers.join(',');
  
  // Create CSV data rows
  const csvRows = data.map(row => {
    return headers.map(header => {
      const value = row[header as keyof StudentData];
      // Escape values that contain commas or quotes
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    }).join(',');
  });

  // Combine header and rows
  const csv = [csvHeaders, ...csvRows].join('\n');
  
  // Create blob and download
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Helper function for standard normal cumulative distribution function
function standardNormalCDF(z: number): number {
  // Approximation using error function
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z / 2);
  const prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - prob : prob;
}

// Helper function to detect outliers using Mahalanobis distance
function detectOutliers(data: Array<{ x: number; y: number }>): boolean[] {
  const n = data.length;
  
  if (n < 3) {
    return new Array(n).fill(false);
  }
  
  // Calculate means
  const meanX = data.reduce((sum, d) => sum + d.x, 0) / n;
  const meanY = data.reduce((sum, d) => sum + d.y, 0) / n;
  
  // Calculate variances and covariance
  let varX = 0;
  let varY = 0;
  let covarXY = 0;
  
  for (const point of data) {
    const dx = point.x - meanX;
    const dy = point.y - meanY;
    varX += dx * dx;
    varY += dy * dy;
    covarXY += dx * dy;
  }
  
  varX /= n;
  varY /= n;
  covarXY /= n;
  
  // Calculate correlation coefficient
  const correlation = covarXY / (Math.sqrt(varX) * Math.sqrt(varY));
  
  // Calculate Mahalanobis distance for each point
  const mahalanobisDistances = data.map(point => {
    const dx = (point.x - meanX) / Math.sqrt(varX);
    const dy = (point.y - meanY) / Math.sqrt(varY);
    
    // Mahalanobis distance formula for bivariate case
    const distance = Math.sqrt(
      (dx * dx + dy * dy - 2 * correlation * dx * dy) / (1 - correlation * correlation)
    );
    
    return distance;
  });
  
  // Use chi-square critical value for 2 degrees of freedom at 0.01 significance level
  // This corresponds to approximately 9.21 (very conservative outlier detection)
  // For more sensitivity, we can use 0.05 level which is approximately 5.99
  const threshold = Math.sqrt(5.99); // ~2.45
  
  return mahalanobisDistances.map(d => d > threshold);
}

export function DashboardOverview() {
  // Separate teacher filters for each card
  const [ssisTeacher, setSsisTeacher] = useState<string>("all");
  const [acesTeacher, setAcesTeacher] = useState<string>("all");
  const [unitProgressTeacher, setUnitProgressTeacher] = useState<string>("all");
  const [selectedMetric, setSelectedMetric] = useState<string>("m_question");
  
  // Debug: Check if data is loading
  console.log('=== DASHBOARD DEBUG ===');
  console.log('Student data length:', studentData.length);
  console.log('Student data sample:', studentData[0]);
  
  const teacherIds = getTeacherIds();
  console.log('Teacher IDs:', teacherIds);

  // Filter students for SSIS card
  const ssisFilteredStudents = useMemo(() => {
    if (ssisTeacher === "all") return studentData;
    return getStudentsByTeacher(ssisTeacher);
  }, [ssisTeacher]);

  // Filter students for ACES card
  const acesFilteredStudents = useMemo(() => {
    if (acesTeacher === "all") return studentData;
    return getStudentsByTeacher(acesTeacher);
  }, [acesTeacher]);

  // Filter students for Unit Progress card
  const unitProgressFilteredStudents = useMemo(() => {
    if (unitProgressTeacher === "all") return studentData;
    return getStudentsByTeacher(unitProgressTeacher);
  }, [unitProgressTeacher]);

  // Calculate summary statistics (using all data)
  const summaryStats = useMemo(() => {
    const safeRound = (value: number, decimals: number = 0): number => {
      if (isNaN(value) || !isFinite(value)) return 0;
      const multiplier = Math.pow(10, decimals);
      return Math.round(value * multiplier) / multiplier;
    };
    
    return {
      totalStudents: studentData.length,
      avgTeacherACES: safeRound(calculateMean(studentData, 'pre_t_totalaces')),
      avgStudentACES: safeRound(calculateMean(studentData, 'pre_s_totalaces')),
      avgBehavior: safeRound(calculateMean(studentData, 'behavior'), 1),
      avgTeacherSelfAware: safeRound(calculateMean(studentData, 'pre_t_selfaware'), 1),
      avgStudentSelfAware: safeRound(calculateMean(studentData, 'pre_s_selfaware'), 1),
    };
  }, []);

  // Prepare data for ACES scatter plot with count-based sizing
  const acesComparisonData = useMemo(() => {
    // Group all students by their exact coordinates
    const coordMap = new Map<string, { count: number; genders: Set<string>; students: string[] }>();
    
    acesFilteredStudents.forEach(student => {
      const key = `${student.pre_t_totalaces},${student.pre_s_totalaces}`;
      if (!coordMap.has(key)) {
        coordMap.set(key, { count: 0, genders: new Set(), students: [] });
      }
      const entry = coordMap.get(key)!;
      entry.count++;
      entry.genders.add(student.gender);
      entry.students.push(student.student_id);
    });
    
    // Create data points with size and color based on overlap
    const data = acesFilteredStudents.map(student => {
      const key = `${student.pre_t_totalaces},${student.pre_s_totalaces}`;
      const entry = coordMap.get(key)!;
      const isMixed = entry.genders.size > 1;
      
      return {
        name: student.student_id,
        teacherACES: student.pre_t_totalaces,
        studentACES: student.pre_s_totalaces,
        count: entry.count,
        color: isMixed ? '#228B22' : (student.gender === 'Male' ? '#FF5F05' : '#13294B'),
        isMixed,
        gender: student.gender,
      };
    });
    
    // Detect outliers using Mahalanobis distance
    const outlierFlags = detectOutliers(
      acesFilteredStudents.map(s => ({ x: s.pre_t_totalaces, y: s.pre_s_totalaces }))
    );
    
    // Remove duplicates (keep one point per coordinate) and mark outliers
    const uniqueData = Array.from(coordMap.entries()).map(([key, entry]) => {
      const [teacherACES, studentACES] = key.split(',').map(Number);
      const isMixed = entry.genders.size > 1;
      const gender = isMixed ? 'Mixed' : Array.from(entry.genders)[0];
      
      // Check if any student at this coordinate is an outlier
      const isOutlier = entry.students.some(studentId => {
        const studentIndex = acesFilteredStudents.findIndex(s => s.student_id === studentId);
        return studentIndex !== -1 && outlierFlags[studentIndex];
      });
      
      return {
        name: entry.students.join(', '),
        teacherACES,
        studentACES,
        count: entry.count,
        color: isMixed ? '#228B22' : (gender === 'Male' ? '#FF5F05' : '#13294B'),
        isMixed,
        gender,
        isOutlier,
      };
    });
    
    return uniqueData;
  }, [acesFilteredStudents]);

  // Calculate Kendall's tau for ACES
  const acesKendallStats = useMemo(() => {
    const data = acesFilteredStudents.map(student => ({
      x: student.pre_t_totalaces,
      y: student.pre_s_totalaces,
    }));
    return calculateKendallTau(data);
  }, [acesFilteredStudents]);

  // Prepare data for SSIS-CIP scatter plots with count-based sizing
  const ssisConstructScatterData = useMemo(() => {
    const constructs = [
      { name: 'Self-Aware', teacherField: 'pre_t_selfaware', studentField: 'pre_s_selfaware' },
      { name: 'Self-Manage', teacherField: 'pre_t_selfmanage', studentField: 'pre_s_selfmanage' },
      { name: 'Social', teacherField: 'pre_t_social', studentField: 'pre_s_social' },
      { name: 'Relationship', teacherField: 'pre_t_relationship', studentField: 'pre_s_relationship' },
      { name: 'Responsible', teacherField: 'pre_t_responsible', studentField: 'pre_s_responsible' },
      { name: 'Academic', teacherField: 'pre_t_academic', studentField: 'pre_s_academic' },
    ];
    
    const scatterDataByConstruct: { [key: string]: any[] } = {};
    
    constructs.forEach(construct => {
      // Group all students by their exact coordinates for this construct
      const coordMap = new Map<string, { count: number; genders: Set<string>; students: string[] }>();
      
      ssisFilteredStudents.forEach(student => {
        const teacherVal = student[construct.teacherField as keyof StudentData] as number;
        const studentVal = student[construct.studentField as keyof StudentData] as number;
        const key = `${teacherVal},${studentVal}`;
        
        if (!coordMap.has(key)) {
          coordMap.set(key, { count: 0, genders: new Set(), students: [] });
        }
        const entry = coordMap.get(key)!;
        entry.count++;
        entry.genders.add(student.gender);
        entry.students.push(student.student_id);
      });
      
      // Detect outliers for this construct
      const outlierFlags = detectOutliers(
        ssisFilteredStudents.map(student => ({
          x: student[construct.teacherField as keyof StudentData] as number,
          y: student[construct.studentField as keyof StudentData] as number,
        }))
      );
      
      // Create unique data points with size and color based on overlap
      const uniqueData = Array.from(coordMap.entries()).map(([key, entry]) => {
        const [teacherRating, studentRating] = key.split(',').map(Number);
        const isMixed = entry.genders.size > 1;
        const gender = isMixed ? 'Mixed' : Array.from(entry.genders)[0];
        
        // Check if any student at this coordinate is an outlier
        const isOutlier = entry.students.some(studentId => {
          const studentIndex = ssisFilteredStudents.findIndex(s => s.student_id === studentId);
          return studentIndex !== -1 && outlierFlags[studentIndex];
        });
        
        return {
          teacherRating,
          studentRating,
          studentId: entry.students.join(', '),
          count: entry.count,
          color: isMixed ? '#228B22' : (gender === 'Male' ? '#FF5F05' : '#13294B'),
          isMixed,
          gender,
          isOutlier,
        };
      });
      
      scatterDataByConstruct[construct.name] = uniqueData;
    });
    
    return scatterDataByConstruct;
  }, [ssisFilteredStudents]);

  // Calculate Kendall's tau for SSIS constructs
  const ssisKendallStats = useMemo(() => {
    const constructs = [
      { name: 'Self-Aware', teacherField: 'pre_t_selfaware', studentField: 'pre_s_selfaware' },
      { name: 'Self-Manage', teacherField: 'pre_t_selfmanage', studentField: 'pre_s_selfmanage' },
      { name: 'Social', teacherField: 'pre_t_social', studentField: 'pre_s_social' },
      { name: 'Relationship', teacherField: 'pre_t_relationship', studentField: 'pre_s_relationship' },
      { name: 'Responsible', teacherField: 'pre_t_responsible', studentField: 'pre_s_responsible' },
      { name: 'Academic', teacherField: 'pre_t_academic', studentField: 'pre_s_academic' },
    ];

    const kendallValues: { [key: string]: { tau: number; z: number; p: number; n: number } } = {};

    constructs.forEach(construct => {
      const data = ssisFilteredStudents.map(student => ({
        x: student[construct.teacherField as keyof StudentData] as number,
        y: student[construct.studentField as keyof StudentData] as number,
      }));
      kendallValues[construct.name] = calculateKendallTau(data);
    });

    return kendallValues;
  }, [ssisFilteredStudents]);

  // Prepare unit progress data (individual student lines for selected metric)
  const unitProgressData = useMemo(() => {
    const safeRound = (value: number): number => {
      if (isNaN(value) || !isFinite(value)) return 0;
      return Math.round(value * 100) / 100; // 2 decimal places for frequencies
    };
    
    const units = getUnitIds();
    const allLogfiles = getLogfileData();
    
    // Get student IDs from filtered students
    const studentIds = unitProgressFilteredStudents.map(s => s.student_id);
    
    // Build data structure: one object per unit with properties for each student
    const result = units.map(unit => {
      const dataPoint: any = { unit };
      
      // For each student, calculate their selected metric for this unit
      studentIds.forEach(studentId => {
        const studentUnitData = allLogfiles.filter(
          d => d.lesson_id.startsWith(unit) && d.student_id === studentId
        );
        
        if (studentUnitData.length > 0) {
          // Average the selected metric across all lessons in the unit
          const metricKey = selectedMetric as keyof LogfileData;
          const avgMetric = studentUnitData.reduce((sum, d) => sum + (d[metricKey] as number), 0) / studentUnitData.length;
          
          dataPoint[studentId] = safeRound(avgMetric);
        } else {
          dataPoint[studentId] = null;
        }
      });
      
      return dataPoint;
    });
    
    return result;
  }, [unitProgressFilteredStudents, selectedMetric]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl">Dashboard Overview</h2>
        <p className="text-muted-foreground">
          Summary of student learning analytics across all measures
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Students</CardDescription>
            <CardTitle className="text-3xl">{summaryStats.totalStudents}</CardTitle>
          </CardHeader>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Avg Teacher ACES</CardDescription>
            <CardTitle className="text-3xl">{summaryStats.avgTeacherACES}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Range: 77-365
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Avg Student ACES</CardDescription>
            <CardTitle className="text-3xl">{summaryStats.avgStudentACES}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Range: 77-365
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Avg Behavior</CardDescription>
            <CardTitle className="text-3xl">{summaryStats.avgBehavior}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Reverse coded (lower is better)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* SSIS-CIP Constructs: Teacher vs Student Ratings Correlation */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle>SSIS-CIP: Teacher vs Student Ratings Correlation</CardTitle>
              <CardDescription>
                Scatter plots showing correlation between teacher and student ratings for each SEL construct ({ssisFilteredStudents.length} students per construct). Point size indicates number of overlapping students. Forest green = mixed gender overlap. Red border = statistical outlier (Mahalanobis distance).
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2">
              <Select value={ssisTeacher} onValueChange={setSsisTeacher}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select teacher" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Teachers</SelectItem>
                  {teacherIds.map(id => (
                    <SelectItem key={id} value={id}>{id}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => downloadCSV(
                  ssisFilteredStudents, 
                  `ssis-data-${ssisTeacher === 'all' ? 'all-teachers' : ssisTeacher}-${new Date().toISOString().split('T')[0]}.csv`
                )}
                className="w-[180px]"
              >
                <Download className="mr-2 h-4 w-4" />
                Download Data
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Self-Aware */}
            <div className="space-y-2">
              <h4 className="text-center">Self-Aware</h4>
              <div className="w-full h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 10, left: 0, bottom: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      type="number"
                      dataKey="teacherRating"
                      domain={[3, 13]}
                      stroke="hsl(var(--foreground))"
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Teacher', position: 'insideBottom', offset: -10, fontSize: 12 }}
                    />
                    <YAxis 
                      type="number"
                      dataKey="studentRating"
                      domain={[3, 13]}
                      stroke="hsl(var(--foreground))"
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Student', angle: -90, position: 'insideLeft', fontSize: 12 }}
                    />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      content={<CustomScatterTooltip />}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--popover))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                        fontSize: '12px'
                      }}
                    />
                    <Scatter 
                      data={ssisConstructScatterData['Self-Aware']} 
                      fill="#FF5F05"
                      shape={(props: any) => {
                        const { cx, cy, payload } = props;
                        const size = 3 + (payload.count * 2);
                        return (
                          <g>
                            <circle 
                              cx={cx} 
                              cy={cy} 
                              r={size} 
                              fill={payload.color}
                              opacity={0.7}
                            />
                            {payload.isOutlier && (
                              <circle 
                                cx={cx} 
                                cy={cy} 
                                r={size + 2} 
                                fill="none"
                                stroke="#ef4444"
                                strokeWidth={2}
                                opacity={0.9}
                              />
                            )}
                          </g>
                        );
                      }}
                    />
                    <ReferenceLine 
                      segment={[{ x: 3, y: 3 }, { x: 13, y: 13 }]} 
                      stroke="#888888" 
                      strokeDasharray="5 5"
                      strokeWidth={1.5}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <TooltipProvider>
                <TooltipUI>
                  <TooltipTrigger asChild>
                    <p className="text-xs text-center text-muted-foreground cursor-help">
                      τ-b = {ssisKendallStats['Self-Aware'].tau}, p {ssisKendallStats['Self-Aware'].p < 0.0001 ? '< .0001' : `= ${ssisKendallStats['Self-Aware'].p}`}, n = {ssisKendallStats['Self-Aware'].n}
                    </p>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-sm">
                    <p>{interpretCorrelation(ssisKendallStats['Self-Aware'].tau, ssisKendallStats['Self-Aware'].p)}</p>
                  </TooltipContent>
                </TooltipUI>
              </TooltipProvider>
            </div>

            {/* Self-Manage */}
            <div className="space-y-2">
              <h4 className="text-center">Self-Manage</h4>
              <div className="w-full h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 10, left: 0, bottom: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      type="number"
                      dataKey="teacherRating"
                      domain={[3, 13]}
                      stroke="hsl(var(--foreground))"
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Teacher', position: 'insideBottom', offset: -10, fontSize: 12 }}
                    />
                    <YAxis 
                      type="number"
                      dataKey="studentRating"
                      domain={[3, 13]}
                      stroke="hsl(var(--foreground))"
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Student', angle: -90, position: 'insideLeft', fontSize: 12 }}
                    />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      content={<CustomScatterTooltip />}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--popover))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                        fontSize: '12px'
                      }}
                    />
                    <Scatter 
                      data={ssisConstructScatterData['Self-Manage']} 
                      fill="#FF5F05"
                      shape={(props: any) => {
                        const { cx, cy, payload } = props;
                        const size = 3 + (payload.count * 2);
                        return (
                          <g>
                            <circle 
                              cx={cx} 
                              cy={cy} 
                              r={size} 
                              fill={payload.color}
                              opacity={0.7}
                            />
                            {payload.isOutlier && (
                              <circle 
                                cx={cx} 
                                cy={cy} 
                                r={size + 2} 
                                fill="none"
                                stroke="#ef4444"
                                strokeWidth={2}
                                opacity={0.9}
                              />
                            )}
                          </g>
                        );
                      }}
                    />
                    <ReferenceLine 
                      segment={[{ x: 3, y: 3 }, { x: 13, y: 13 }]} 
                      stroke="#888888" 
                      strokeDasharray="5 5"
                      strokeWidth={1.5}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <TooltipProvider>
                <TooltipUI>
                  <TooltipTrigger asChild>
                    <p className="text-xs text-center text-muted-foreground cursor-help">
                      τ-b = {ssisKendallStats['Self-Manage'].tau}, p {ssisKendallStats['Self-Manage'].p < 0.0001 ? '< .0001' : `= ${ssisKendallStats['Self-Manage'].p}`}, n = {ssisKendallStats['Self-Manage'].n}
                    </p>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-sm">
                    <p>{interpretCorrelation(ssisKendallStats['Self-Manage'].tau, ssisKendallStats['Self-Manage'].p)}</p>
                  </TooltipContent>
                </TooltipUI>
              </TooltipProvider>
            </div>

            {/* Social */}
            <div className="space-y-2">
              <h4 className="text-center">Social</h4>
              <div className="w-full h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 10, left: 0, bottom: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      type="number"
                      dataKey="teacherRating"
                      domain={[3, 13]}
                      stroke="hsl(var(--foreground))"
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Teacher', position: 'insideBottom', offset: -10, fontSize: 12 }}
                    />
                    <YAxis 
                      type="number"
                      dataKey="studentRating"
                      domain={[3, 13]}
                      stroke="hsl(var(--foreground))"
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Student', angle: -90, position: 'insideLeft', fontSize: 12 }}
                    />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      content={<CustomScatterTooltip />}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--popover))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                        fontSize: '12px'
                      }}
                    />
                    <Scatter 
                      data={ssisConstructScatterData['Social']} 
                      fill="#FF5F05"
                      shape={(props: any) => {
                        const { cx, cy, payload } = props;
                        const size = 3 + (payload.count * 2);
                        return (
                          <g>
                            <circle 
                              cx={cx} 
                              cy={cy} 
                              r={size} 
                              fill={payload.color}
                              opacity={0.7}
                            />
                            {payload.isOutlier && (
                              <circle 
                                cx={cx} 
                                cy={cy} 
                                r={size + 2} 
                                fill="none"
                                stroke="#ef4444"
                                strokeWidth={2}
                                opacity={0.9}
                              />
                            )}
                          </g>
                        );
                      }}
                    />
                    <ReferenceLine 
                      segment={[{ x: 3, y: 3 }, { x: 13, y: 13 }]} 
                      stroke="#888888" 
                      strokeDasharray="5 5"
                      strokeWidth={1.5}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <TooltipProvider>
                <TooltipUI>
                  <TooltipTrigger asChild>
                    <p className="text-xs text-center text-muted-foreground cursor-help">
                      τ-b = {ssisKendallStats['Social'].tau}, p {ssisKendallStats['Social'].p < 0.0001 ? '< .0001' : `= ${ssisKendallStats['Social'].p}`}, n = {ssisKendallStats['Social'].n}
                    </p>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-sm">
                    <p>{interpretCorrelation(ssisKendallStats['Social'].tau, ssisKendallStats['Social'].p)}</p>
                  </TooltipContent>
                </TooltipUI>
              </TooltipProvider>
            </div>

            {/* Relationship */}
            <div className="space-y-2">
              <h4 className="text-center">Relationship</h4>
              <div className="w-full h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 10, left: 0, bottom: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      type="number"
                      dataKey="teacherRating"
                      domain={[3, 13]}
                      stroke="hsl(var(--foreground))"
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Teacher', position: 'insideBottom', offset: -10, fontSize: 12 }}
                    />
                    <YAxis 
                      type="number"
                      dataKey="studentRating"
                      domain={[3, 13]}
                      stroke="hsl(var(--foreground))"
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Student', angle: -90, position: 'insideLeft', fontSize: 12 }}
                    />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      content={<CustomScatterTooltip />}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--popover))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                        fontSize: '12px'
                      }}
                    />
                    <Scatter 
                      data={ssisConstructScatterData['Relationship']} 
                      fill="#FF5F05"
                      shape={(props: any) => {
                        const { cx, cy, payload } = props;
                        const size = 3 + (payload.count * 2);
                        return (
                          <g>
                            <circle 
                              cx={cx} 
                              cy={cy} 
                              r={size} 
                              fill={payload.color}
                              opacity={0.7}
                            />
                            {payload.isOutlier && (
                              <circle 
                                cx={cx} 
                                cy={cy} 
                                r={size + 2} 
                                fill="none"
                                stroke="#ef4444"
                                strokeWidth={2}
                                opacity={0.9}
                              />
                            )}
                          </g>
                        );
                      }}
                    />
                    <ReferenceLine 
                      segment={[{ x: 3, y: 3 }, { x: 13, y: 13 }]} 
                      stroke="#888888" 
                      strokeDasharray="5 5"
                      strokeWidth={1.5}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <TooltipProvider>
                <TooltipUI>
                  <TooltipTrigger asChild>
                    <p className="text-xs text-center text-muted-foreground cursor-help">
                      τ-b = {ssisKendallStats['Relationship'].tau}, p {ssisKendallStats['Relationship'].p < 0.0001 ? '< .0001' : `= ${ssisKendallStats['Relationship'].p}`}, n = {ssisKendallStats['Relationship'].n}
                    </p>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-sm">
                    <p>{interpretCorrelation(ssisKendallStats['Relationship'].tau, ssisKendallStats['Relationship'].p)}</p>
                  </TooltipContent>
                </TooltipUI>
              </TooltipProvider>
            </div>

            {/* Responsible */}
            <div className="space-y-2">
              <h4 className="text-center">Responsible</h4>
              <div className="w-full h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 10, left: 0, bottom: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      type="number"
                      dataKey="teacherRating"
                      domain={[3, 13]}
                      stroke="hsl(var(--foreground))"
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Teacher', position: 'insideBottom', offset: -10, fontSize: 12 }}
                    />
                    <YAxis 
                      type="number"
                      dataKey="studentRating"
                      domain={[3, 13]}
                      stroke="hsl(var(--foreground))"
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Student', angle: -90, position: 'insideLeft', fontSize: 12 }}
                    />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      content={<CustomScatterTooltip />}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--popover))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                        fontSize: '12px'
                      }}
                    />
                    <Scatter 
                      data={ssisConstructScatterData['Responsible']} 
                      fill="#FF5F05"
                      shape={(props: any) => {
                        const { cx, cy, payload } = props;
                        const size = 3 + (payload.count * 2);
                        return (
                          <g>
                            <circle 
                              cx={cx} 
                              cy={cy} 
                              r={size} 
                              fill={payload.color}
                              opacity={0.7}
                            />
                            {payload.isOutlier && (
                              <circle 
                                cx={cx} 
                                cy={cy} 
                                r={size + 2} 
                                fill="none"
                                stroke="#ef4444"
                                strokeWidth={2}
                                opacity={0.9}
                              />
                            )}
                          </g>
                        );
                      }}
                    />
                    <ReferenceLine 
                      segment={[{ x: 3, y: 3 }, { x: 13, y: 13 }]} 
                      stroke="#888888" 
                      strokeDasharray="5 5"
                      strokeWidth={1.5}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <TooltipProvider>
                <TooltipUI>
                  <TooltipTrigger asChild>
                    <p className="text-xs text-center text-muted-foreground cursor-help">
                      τ-b = {ssisKendallStats['Responsible'].tau}, p {ssisKendallStats['Responsible'].p < 0.0001 ? '< .0001' : `= ${ssisKendallStats['Responsible'].p}`}, n = {ssisKendallStats['Responsible'].n}
                    </p>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-sm">
                    <p>{interpretCorrelation(ssisKendallStats['Responsible'].tau, ssisKendallStats['Responsible'].p)}</p>
                  </TooltipContent>
                </TooltipUI>
              </TooltipProvider>
            </div>

            {/* Academic */}
            <div className="space-y-2">
              <h4 className="text-center">Academic</h4>
              <div className="w-full h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 10, left: 0, bottom: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      type="number"
                      dataKey="teacherRating"
                      domain={[3, 13]}
                      stroke="hsl(var(--foreground))"
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Teacher', position: 'insideBottom', offset: -10, fontSize: 12 }}
                    />
                    <YAxis 
                      type="number"
                      dataKey="studentRating"
                      domain={[3, 13]}
                      stroke="hsl(var(--foreground))"
                      tick={{ fontSize: 12 }}
                      label={{ value: 'Student', angle: -90, position: 'insideLeft', fontSize: 12 }}
                    />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      content={<CustomScatterTooltip />}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--popover))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                        fontSize: '12px'
                      }}
                    />
                    <Scatter 
                      data={ssisConstructScatterData['Academic']} 
                      fill="#FF5F05"
                      shape={(props: any) => {
                        const { cx, cy, payload } = props;
                        const size = 3 + (payload.count * 2);
                        return (
                          <g>
                            <circle 
                              cx={cx} 
                              cy={cy} 
                              r={size} 
                              fill={payload.color}
                              opacity={0.7}
                            />
                            {payload.isOutlier && (
                              <circle 
                                cx={cx} 
                                cy={cy} 
                                r={size + 2} 
                                fill="none"
                                stroke="#ef4444"
                                strokeWidth={2}
                                opacity={0.9}
                              />
                            )}
                          </g>
                        );
                      }}
                    />
                    <ReferenceLine 
                      segment={[{ x: 3, y: 3 }, { x: 13, y: 13 }]} 
                      stroke="#888888" 
                      strokeDasharray="5 5"
                      strokeWidth={1.5}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <TooltipProvider>
                <TooltipUI>
                  <TooltipTrigger asChild>
                    <p className="text-xs text-center text-muted-foreground cursor-help">
                      τ-b = {ssisKendallStats['Academic'].tau}, p {ssisKendallStats['Academic'].p < 0.0001 ? '< .0001' : `= ${ssisKendallStats['Academic'].p}`}, n = {ssisKendallStats['Academic'].n}
                    </p>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-sm">
                    <p>{interpretCorrelation(ssisKendallStats['Academic'].tau, ssisKendallStats['Academic'].p)}</p>
                  </TooltipContent>
                </TooltipUI>
              </TooltipProvider>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ACES Scores: Teacher vs Student Correlation */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle>ACES Total Scores: Teacher vs Student</CardTitle>
              <CardDescription>
                Scatter plot showing correlation between teacher and student ACES ratings. Point size indicates number of overlapping students. Dark orange = Male, Dark blue = Female, Forest green = Mixed gender overlap. Red border = statistical outlier (Mahalanobis distance).
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2">
              <Select value={acesTeacher} onValueChange={setAcesTeacher}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select teacher" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Teachers</SelectItem>
                  {teacherIds.map(id => (
                    <SelectItem key={id} value={id}>{id}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => downloadCSV(
                  acesFilteredStudents, 
                  `aces-data-${acesTeacher === 'all' ? 'all-teachers' : acesTeacher}-${new Date().toISOString().split('T')[0]}.csv`
                )}
                className="w-[180px]"
              >
                <Download className="mr-2 h-4 w-4" />
                Download Data
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="w-full h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  type="number" 
                  dataKey="teacherACES" 
                  name="Teacher ACES" 
                  domain={[50, 380]}
                  stroke="hsl(var(--foreground))"
                  label={{ value: 'Teacher ACES Score', position: 'insideBottom', offset: -5, fill: 'hsl(var(--foreground))' }}
                />
                <YAxis 
                  type="number" 
                  dataKey="studentACES" 
                  name="Student ACES"
                  domain={[50, 380]}
                  stroke="hsl(var(--foreground))"
                  label={{ value: 'Student ACES Score', angle: -90, position: 'insideLeft', fill: 'hsl(var(--foreground))' }}
                />
                <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      content={<CustomScatterTooltip />}
                      contentStyle={{ 
                    backgroundColor: 'hsl(var(--popover))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px'
                  }}
                />
                <Scatter 
                  data={acesComparisonData} 
                  fill="#FF5F05"
                  shape={(props: any) => {
                    const { cx, cy, payload } = props;
                    const size = 4 + (payload.count * 2);
                    return (
                      <g>
                        <circle 
                          cx={cx} 
                          cy={cy} 
                          r={size} 
                          fill={payload.color}
                          opacity={0.7}
                        />
                        {payload.isOutlier && (
                          <circle 
                            cx={cx} 
                            cy={cy} 
                            r={size + 2} 
                            fill="none"
                            stroke="#ef4444"
                            strokeWidth={2}
                            opacity={0.9}
                          />
                        )}
                      </g>
                    );
                  }}
                />
                <ReferenceLine 
                  segment={[{ x: 50, y: 50 }, { x: 380, y: 380 }]} 
                  stroke="#888888" 
                  strokeDasharray="5 5"
                  strokeWidth={2}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <TooltipProvider>
            <TooltipUI>
              <TooltipTrigger asChild>
                <p className="text-sm text-center text-muted-foreground mt-2 cursor-help">
                  τ-b = {acesKendallStats.tau}, p {acesKendallStats.p < 0.0001 ? '< .0001' : `= ${acesKendallStats.p}`}, n = {acesKendallStats.n}
                </p>
              </TooltipTrigger>
              <TooltipContent className="max-w-sm">
                <p>{interpretCorrelation(acesKendallStats.tau, acesKendallStats.p)}</p>
              </TooltipContent>
            </TooltipUI>
          </TooltipProvider>
        </CardContent>
      </Card>

      {/* Unit Progress */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 flex-1">
              <CardTitle>Reasoning Metrics Progress Across Units</CardTitle>
              <CardDescription>
                Individual student reasoning metric trajectories by unit ({unitProgressFilteredStudents.length} students)
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <div className="flex flex-col gap-2">
                <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                  <SelectTrigger className="w-[240px]">
                    <SelectValue placeholder="Select metric" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="m_question">Question asking frequency</SelectItem>
                    <SelectItem value="m_connect">Logical connectiveness frequency</SelectItem>
                    <SelectItem value="m_epistemic">Epistemic instance frequency</SelectItem>
                  </SelectContent>
                </Select>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    const logfileData = getLogfileData();
                    const filteredStudentIds = unitProgressFilteredStudents.map(s => s.student_id);
                    const filteredLogData = logfileData.filter(log => filteredStudentIds.includes(log.student_id));
                    downloadCSV(
                      filteredLogData as any, 
                      `logfile-data-${unitProgressTeacher === 'all' ? 'all-teachers' : unitProgressTeacher}-${new Date().toISOString().split('T')[0]}.csv`
                    );
                  }}
                  className="w-[240px]"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Data
                </Button>
              </div>
              <Select value={unitProgressTeacher} onValueChange={setUnitProgressTeacher}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select teacher" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Teachers</SelectItem>
                  {teacherIds.map(id => (
                    <SelectItem key={id} value={id}>{id}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="w-full h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={unitProgressData} margin={{ top: 20, right: 30, left: 60, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="unit" stroke="hsl(var(--foreground))" />
                <YAxis 
                  stroke="hsl(var(--foreground))" 
                  label={{ 
                    value: selectedMetric === 'm_question' ? 'Question asking frequency' : 
                           selectedMetric === 'm_connect' ? 'Logical connectiveness frequency' : 
                           'Epistemic instance frequency', 
                    angle: -90, 
                    position: 'insideLeft' 
                  }} 
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--popover))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px'
                  }}
                />
                {unitProgressFilteredStudents.map((student, index) => {
                  // Generate colors based on gender
                  const color = student.gender === 'Male' ? '#FF5F05' : '#13294B';
                  return (
                    <Line 
                      key={student.student_id}
                      type="monotone" 
                      dataKey={student.student_id}
                      stroke={color}
                      strokeWidth={1.5}
                      dot={false}
                      strokeOpacity={0.6}
                      connectNulls
                    />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}



