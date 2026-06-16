export interface StudentData {
  student_id: string;
  teacher_id: string;
  gender: 'Male' | 'Female';
  pre_t_selfaware: number;
  pre_t_selfmanage: number;
  pre_t_social: number;
  pre_t_relationship: number;
  pre_t_responsible: number;
  pre_t_engagement: number;
  pre_t_motivation: number;
  pre_t_academic: number;
  pre_s_selfaware: number;
  pre_s_selfmanage: number;
  pre_s_social: number;
  pre_s_relationship: number;
  pre_s_responsible: number;
  pre_s_engagement: number;
  pre_s_motivation: number;
  pre_s_academic: number;
  pre_t_skills: number;
  pre_t_enable: number;
  pre_t_totalaces: number;
  pre_s_skills: number;
  pre_s_enable: number;
  pre_s_totalaces: number;
  behavior: number;
}

// Generate sample data directly in TypeScript
const generateStudentData = (): StudentData[] => {
  const teachers = ['T001', 'T002', 'T003', 'T004'];
  const students: StudentData[] = [];
  
  for (let i = 0; i < 60; i++) {
    const teacherIndex = Math.floor(i / 15);
    const studentId = `S${String(i + 1).padStart(3, '0')}`;
    
    // Assign gender (roughly 50/50 split)
    const gender: 'Male' | 'Female' = i % 2 === 0 ? 'Male' : 'Female';
    
    // For first 40 students, add more variation and disagreement
    // For last 20 students, keep moderate correlation
    const addHighVariation = i < 40;
    
    if (addHighVariation) {
      // Generate a "true" ability level that both teacher and student are observing
      const trueAbility = 5 + Math.floor(Math.random() * 6); // 5-10 (middle range)
      
      // Teacher adds their perspective bias + noise
      const teacherBias = Math.random() < 0.5 ? -1 : 1; // Sometimes higher, sometimes lower
      const teacherNoise = () => Math.floor(Math.random() * 3) - 1; // -1, 0, or 1
      
      // Student adds their perspective bias + noise  
      const studentBias = Math.random() < 0.5 ? -1 : 1;
      const studentNoise = () => Math.floor(Math.random() * 3) - 1;
      
      // Generate correlated but not identical ratings
      const t_selfaware = Math.max(4, Math.min(12, trueAbility + teacherBias + teacherNoise()));
      const t_selfmanage = Math.max(4, Math.min(12, trueAbility + teacherBias + teacherNoise()));
      const t_social = Math.max(4, Math.min(12, trueAbility + teacherBias + teacherNoise()));
      const t_relationship = Math.max(4, Math.min(12, trueAbility + teacherBias + teacherNoise()));
      const t_responsible = Math.max(4, Math.min(12, trueAbility + teacherBias + teacherNoise()));
      const t_academic = Math.max(4, Math.min(12, trueAbility + teacherBias + teacherNoise()));
      const t_engagement = t_academic;
      const t_motivation = t_academic;
      
      // Student ratings correlated with true ability but with independent noise
      const s_selfaware = Math.max(4, Math.min(12, trueAbility + studentBias + studentNoise()));
      const s_selfmanage = Math.max(4, Math.min(12, trueAbility + studentBias + studentNoise()));
      const s_social = Math.max(4, Math.min(12, trueAbility + studentBias + studentNoise()));
      const s_relationship = Math.max(4, Math.min(12, trueAbility + studentBias + studentNoise()));
      const s_responsible = Math.max(4, Math.min(12, trueAbility + studentBias + studentNoise()));
      const s_academic = Math.max(4, Math.min(12, trueAbility + studentBias + studentNoise()));
      const s_engagement = s_academic;
      const s_motivation = s_academic;
      
      // Calculate ACES scores with moderate variation
      const t_skills = (t_selfaware + t_selfmanage + t_social + t_relationship + t_responsible) * 2 + Math.floor(Math.random() * 30) + 45;
      const t_enable = (t_relationship + t_responsible + t_academic) * 3 + Math.floor(Math.random() * 40) + 65;
      const t_totalaces = t_skills + t_enable;
      
      const s_skills = (s_selfaware + s_selfmanage + s_social + s_relationship + s_responsible) * 2 + Math.floor(Math.random() * 30) + 40;
      const s_enable = (s_relationship + s_responsible + s_academic) * 3 + Math.floor(Math.random() * 40) + 60;
      const s_totalaces = s_skills + s_enable;
      
      // Behavior count based on true ability
      const behavior = Math.max(1, Math.min(30, Math.floor(32 - trueAbility * 2.5 + Math.random() * 8)));
      
      students.push({
        student_id: studentId,
        teacher_id: teachers[teacherIndex],
        gender: gender,
        pre_t_selfaware: t_selfaware,
        pre_t_selfmanage: t_selfmanage,
        pre_t_social: t_social,
        pre_t_relationship: t_relationship,
        pre_t_responsible: t_responsible,
        pre_t_engagement: t_engagement,
        pre_t_motivation: t_motivation,
        pre_t_academic: t_academic,
        pre_s_selfaware: s_selfaware,
        pre_s_selfmanage: s_selfmanage,
        pre_s_social: s_social,
        pre_s_relationship: s_relationship,
        pre_s_responsible: s_responsible,
        pre_s_engagement: s_engagement,
        pre_s_motivation: s_motivation,
        pre_s_academic: s_academic,
        pre_t_skills: t_skills,
        pre_t_enable: t_enable,
        pre_t_totalaces: t_totalaces,
        pre_s_skills: s_skills,
        pre_s_enable: s_enable,
        pre_s_totalaces: s_totalaces,
        behavior: behavior,
      });
    } else {
      // Last 20 students: moderate correlation
      const baseLevel = 5 + Math.floor(Math.random() * 5); // 5-9
      const variation = () => Math.floor(Math.random() * 3) - 1; // -1, 0, or 1
      
      const t_selfaware = Math.max(4, Math.min(12, baseLevel + variation()));
      const t_selfmanage = Math.max(4, Math.min(12, baseLevel + variation()));
      const t_social = Math.max(4, Math.min(12, baseLevel + variation()));
      const t_relationship = Math.max(4, Math.min(12, baseLevel + variation()));
      const t_responsible = Math.max(4, Math.min(12, baseLevel + variation()));
      const t_academic = Math.max(4, Math.min(12, baseLevel + variation()));
      const t_engagement = t_academic;
      const t_motivation = t_academic;
      
      const s_selfaware = Math.max(4, Math.min(12, t_selfaware + variation()));
      const s_selfmanage = Math.max(4, Math.min(12, t_selfmanage + variation()));
      const s_social = Math.max(4, Math.min(12, t_social + variation()));
      const s_relationship = Math.max(4, Math.min(12, t_relationship + variation()));
      const s_responsible = Math.max(4, Math.min(12, t_responsible + variation()));
      const s_academic = Math.max(4, Math.min(12, t_academic + variation()));
      const s_engagement = s_academic;
      const s_motivation = s_academic;
      
      // Calculate ACES scores
      const t_skills = (t_selfaware + t_selfmanage + t_social + t_relationship + t_responsible) * 2 + Math.floor(Math.random() * 20) + 50;
      const t_enable = (t_relationship + t_responsible + t_academic) * 3 + Math.floor(Math.random() * 30) + 70;
      const t_totalaces = t_skills + t_enable;
      
      const s_skills = (s_selfaware + s_selfmanage + s_social + s_relationship + s_responsible) * 2 + Math.floor(Math.random() * 20) + 45;
      const s_enable = (s_relationship + s_responsible + s_academic) * 3 + Math.floor(Math.random() * 30) + 65;
      const s_totalaces = s_skills + s_enable;
      
      // Behavior count (reverse coded, lower is better)
      const behavior = Math.max(1, Math.min(30, Math.floor(30 - baseLevel * 2 + Math.random() * 10)));
      
      students.push({
        student_id: studentId,
        teacher_id: teachers[teacherIndex],
        gender: gender,
        pre_t_selfaware: t_selfaware,
        pre_t_selfmanage: t_selfmanage,
        pre_t_social: t_social,
        pre_t_relationship: t_relationship,
        pre_t_responsible: t_responsible,
        pre_t_engagement: t_engagement,
        pre_t_motivation: t_motivation,
        pre_t_academic: t_academic,
        pre_s_selfaware: s_selfaware,
        pre_s_selfmanage: s_selfmanage,
        pre_s_social: s_social,
        pre_s_relationship: s_relationship,
        pre_s_responsible: s_responsible,
        pre_s_engagement: s_engagement,
        pre_s_motivation: s_motivation,
        pre_s_academic: s_academic,
        pre_t_skills: t_skills,
        pre_t_enable: t_enable,
        pre_t_totalaces: t_totalaces,
        pre_s_skills: s_skills,
        pre_s_enable: s_enable,
        pre_s_totalaces: s_totalaces,
        behavior: behavior,
      });
    }
  }
  
  return students;
};

export const studentData: StudentData[] = generateStudentData();

// Helper functions for data analysis
export const getTeacherIds = (): string[] => {
  return Array.from(new Set(studentData.map(s => s.teacher_id))).sort();
};

export const getStudentsByTeacher = (teacherId: string): StudentData[] => {
  return studentData.filter(s => s.teacher_id === teacherId);
};

export const getStudentById = (studentId: string): StudentData | undefined => {
  return studentData.find(s => s.student_id === studentId);
};

// Calculate mean for a specific measure
export const calculateMean = (data: StudentData[], field: keyof StudentData): number => {
  const values = data.map(s => s[field] as number).filter(v => typeof v === 'number' && !isNaN(v));
  if (values.length === 0) return 0;
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  return isNaN(mean) ? 0 : mean;
};

// Calculate standard deviation
export const calculateStdDev = (data: StudentData[], field: keyof StudentData): number => {
  const mean = calculateMean(data, field);
  const values = data.map(s => s[field] as number).filter(v => typeof v === 'number' && !isNaN(v));
  if (values.length === 0) return 0;
  const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
  const variance = squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
  const stdDev = Math.sqrt(variance);
  return isNaN(stdDev) ? 0 : stdDev;
};

// Summary statistics for a teacher
export const getTeacherSummary = (teacherId: string) => {
  const students = getStudentsByTeacher(teacherId);
  
  return {
    teacherId,
    studentCount: students.length,
    avgTeacherSelfAware: calculateMean(students, 'pre_t_selfaware'),
    avgStudentSelfAware: calculateMean(students, 'pre_s_selfaware'),
    avgTeacherACES: calculateMean(students, 'pre_t_totalaces'),
    avgStudentACES: calculateMean(students, 'pre_s_totalaces'),
    avgBehavior: calculateMean(students, 'behavior'),
  };
};
