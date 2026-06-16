import { studentData } from "./student-data";

export interface LogfileData {
  student_id: string;
  lesson_id: string;
  n_grammar: number;
  n_spelling: number;
  m_grammar: number;
  m_spelling: number;
  flesch_lesson: number;
  flesch_unit: number;
  n_question: number;
  n_connect: number;
  n_epistemic: number;
  m_question: number;
  m_connect: number;
  m_epistemic: number;
  resp_latency_lesson: number;
  screen_latency_lesson: number;
  n_chat: number;
  n_words: number;
  n_content_mention: number;
  n_question_engage: number;
  n_gibber: number;
  n_words_lesson: number;
  resp_latency_unit: number;
  screen_latency_unit: number;
  m_chat: number;
  m_words: number;
  m_content_mention: number;
  m_question_engage: number;
  m_gibber: number;
  n_words_unit: number;
}

// Generate all lesson IDs
const generateLessonIds = (): string[] => {
  const lessons: string[] = [];
  for (let unit = 1; unit <= 12; unit++) {
    const unitStr = `U${unit.toString().padStart(2, '0')}`;
    for (let lesson = 1; lesson <= 3; lesson++) {
      lessons.push(`${unitStr}L${lesson}`);
    }
  }
  return lessons;
};

// Helper to get unit from lesson_id
const getUnitFromLesson = (lessonId: string): string => {
  return lessonId.substring(0, 3); // e.g., "U01" from "U01L1"
};

// Random number generator with bias toward certain ranges
const randomInRange = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Generate Flesch score biased toward 50-79
const generateFlesch = (): number => {
  const rand = Math.random();
  if (rand < 0.7) {
    // 70% in 50-79 range
    return randomInRange(50, 79);
  } else if (rand < 0.85) {
    // 15% in 40-49 range
    return randomInRange(40, 49);
  } else if (rand < 0.95) {
    // 10% in 80-89 range
    return randomInRange(80, 89);
  } else {
    // 5% in other ranges
    return randomInRange(20, 39);
  }
};

// Generate latency score biased toward 2.25-3.75
const generateLatency = (): number => {
  const rand = Math.random();
  if (rand < 0.7) {
    // 70% in 2.25-3.75 range
    return Math.round((Math.random() * 1.5 + 2.25) * 100) / 100;
  } else if (rand < 0.85) {
    // 15% in 1.01-2.24 range
    return Math.round((Math.random() * 1.23 + 1.01) * 100) / 100;
  } else {
    // 15% in 3.76-5.59 range
    return Math.round((Math.random() * 1.83 + 3.76) * 100) / 100;
  }
};

// Generate biased random in range
const generateBiased = (min: number, max: number, biasMin: number, biasMax: number, biasProbability: number = 0.7): number => {
  const rand = Math.random();
  if (rand < biasProbability) {
    return randomInRange(biasMin, biasMax);
  } else {
    // Generate from either below bias or above bias
    if (Math.random() < 0.5 && biasMin > min) {
      return randomInRange(min, biasMin - 1);
    } else if (biasMax < max) {
      return randomInRange(biasMax + 1, max);
    } else {
      return randomInRange(biasMin, biasMax);
    }
  }
};

// Generate logfile data for all students
const generateLogfileData = (): LogfileData[] => {
  const allLessons = generateLessonIds();
  const logfileData: LogfileData[] = [];
  
  // Map to store lesson-level data before calculating unit averages
  const studentLessonData: Map<string, Map<string, Partial<LogfileData>>> = new Map();

  studentData.forEach(student => {
    const studentId = student.student_id;
    studentLessonData.set(studentId, new Map());
    
    // Determine which lessons this student attended (30-36 out of 36)
    const numLessonsToAttend = randomInRange(30, 36);
    const attendedLessons = new Set<string>();
    
    // Always include some lessons from each unit to ensure data diversity
    // First, add at least 2 lessons per unit
    for (let unit = 1; unit <= 12; unit++) {
      const unitStr = `U${unit.toString().padStart(2, '0')}`;
      const unitLessons = [1, 2, 3];
      const numToAdd = Math.random() < 0.8 ? 3 : 2; // 80% chance of all 3 lessons
      
      // Shuffle and take first numToAdd
      const shuffled = unitLessons.sort(() => Math.random() - 0.5);
      for (let i = 0; i < numToAdd; i++) {
        attendedLessons.add(`${unitStr}L${shuffled[i]}`);
      }
    }
    
    // If we need more lessons to reach numLessonsToAttend, add random ones
    while (attendedLessons.size < numLessonsToAttend) {
      const randomLesson = allLessons[Math.floor(Math.random() * allLessons.length)];
      attendedLessons.add(randomLesson);
    }
    
    // If we have too many, remove random ones (keeping at least 2 per unit)
    while (attendedLessons.size > numLessonsToAttend) {
      const lessonsArray = Array.from(attendedLessons);
      const randomLesson = lessonsArray[Math.floor(Math.random() * lessonsArray.length)];
      const unit = getUnitFromLesson(randomLesson);
      const unitLessons = lessonsArray.filter(l => l.startsWith(unit));
      
      // Only remove if this unit has more than 2 lessons
      if (unitLessons.length > 2) {
        attendedLessons.delete(randomLesson);
      } else {
        // Try another lesson
        const otherLesson = lessonsArray.find(l => {
          const u = getUnitFromLesson(l);
          const uLessons = lessonsArray.filter(x => x.startsWith(u));
          return uLessons.length > 2;
        });
        if (otherLesson) {
          attendedLessons.delete(otherLesson);
        } else {
          break; // Can't remove any more
        }
      }
    }
    
    // Generate lesson-level data
    attendedLessons.forEach(lessonId => {
      const lessonData: Partial<LogfileData> = {
        student_id: studentId,
        lesson_id: lessonId,
        n_grammar: randomInRange(0, 30),
        n_spelling: randomInRange(0, 30),
        flesch_lesson: generateFlesch(),
        n_question: randomInRange(0, 12),
        n_connect: randomInRange(0, 12),
        n_epistemic: randomInRange(0, 12),
        resp_latency_lesson: generateLatency(),
        screen_latency_lesson: generateLatency(),
        n_chat: generateBiased(0, 15, 2, 6, 0.7),
        n_words: generateBiased(0, 30, 3, 8, 0.7),
        n_content_mention: generateBiased(0, 5, 0, 2, 0.7),
        n_question_engage: randomInRange(0, 3),
        n_gibber: generateBiased(0, 15, 0, 5, 0.7),
        n_words_lesson: generateBiased(0, 300, 6, 40, 0.7),
      };
      
      studentLessonData.get(studentId)!.set(lessonId, lessonData);
    });
  });

  // Calculate unit-level averages
  studentLessonData.forEach((lessons, studentId) => {
    // Group lessons by unit
    const unitGroups: Map<string, Partial<LogfileData>[]> = new Map();
    
    lessons.forEach((lessonData, lessonId) => {
      const unit = getUnitFromLesson(lessonId);
      if (!unitGroups.has(unit)) {
        unitGroups.set(unit, []);
      }
      unitGroups.get(unit)!.push(lessonData);
    });
    
    // Calculate averages for each unit
    const unitAverages: Map<string, {
      m_grammar: number;
      m_spelling: number;
      flesch_unit: number;
      m_question: number;
      m_connect: number;
      m_epistemic: number;
      resp_latency_unit: number;
      screen_latency_unit: number;
      m_chat: number;
      m_words: number;
      m_content_mention: number;
      m_question_engage: number;
      m_gibber: number;
      n_words_unit: number;
    }> = new Map();
    
    unitGroups.forEach((unitLessons, unit) => {
      const avg = {
        m_grammar: Math.round(unitLessons.reduce((sum, l) => sum + (l.n_grammar || 0), 0) / unitLessons.length * 10) / 10,
        m_spelling: Math.round(unitLessons.reduce((sum, l) => sum + (l.n_spelling || 0), 0) / unitLessons.length * 10) / 10,
        flesch_unit: Math.round(unitLessons.reduce((sum, l) => sum + (l.flesch_lesson || 0), 0) / unitLessons.length * 10) / 10,
        m_question: Math.round(unitLessons.reduce((sum, l) => sum + (l.n_question || 0), 0) / unitLessons.length * 10) / 10,
        m_connect: Math.round(unitLessons.reduce((sum, l) => sum + (l.n_connect || 0), 0) / unitLessons.length * 10) / 10,
        m_epistemic: Math.round(unitLessons.reduce((sum, l) => sum + (l.n_epistemic || 0), 0) / unitLessons.length * 10) / 10,
        resp_latency_unit: Math.round(unitLessons.reduce((sum, l) => sum + (l.resp_latency_lesson || 0), 0) / unitLessons.length * 100) / 100,
        screen_latency_unit: Math.round(unitLessons.reduce((sum, l) => sum + (l.screen_latency_lesson || 0), 0) / unitLessons.length * 100) / 100,
        m_chat: Math.round(unitLessons.reduce((sum, l) => sum + (l.n_chat || 0), 0) / unitLessons.length * 10) / 10,
        m_words: Math.round(unitLessons.reduce((sum, l) => sum + (l.n_words || 0), 0) / unitLessons.length * 10) / 10,
        m_content_mention: Math.round(unitLessons.reduce((sum, l) => sum + (l.n_content_mention || 0), 0) / unitLessons.length * 10) / 10,
        m_question_engage: Math.round(unitLessons.reduce((sum, l) => sum + (l.n_question_engage || 0), 0) / unitLessons.length * 10) / 10,
        m_gibber: Math.round(unitLessons.reduce((sum, l) => sum + (l.n_gibber || 0), 0) / unitLessons.length * 10) / 10,
        n_words_unit: unitLessons.reduce((sum, l) => sum + (l.n_words_lesson || 0), 0), // Sum, not average
      };
      unitAverages.set(unit, avg);
    });
    
    // Create final records with unit averages
    lessons.forEach((lessonData, lessonId) => {
      const unit = getUnitFromLesson(lessonId);
      const unitAvg = unitAverages.get(unit)!;
      
      logfileData.push({
        student_id: lessonData.student_id!,
        lesson_id: lessonData.lesson_id!,
        n_grammar: lessonData.n_grammar!,
        n_spelling: lessonData.n_spelling!,
        m_grammar: unitAvg.m_grammar,
        m_spelling: unitAvg.m_spelling,
        flesch_lesson: lessonData.flesch_lesson!,
        flesch_unit: unitAvg.flesch_unit,
        n_question: lessonData.n_question!,
        n_connect: lessonData.n_connect!,
        n_epistemic: lessonData.n_epistemic!,
        m_question: unitAvg.m_question,
        m_connect: unitAvg.m_connect,
        m_epistemic: unitAvg.m_epistemic,
        resp_latency_lesson: lessonData.resp_latency_lesson!,
        screen_latency_lesson: lessonData.screen_latency_lesson!,
        n_chat: lessonData.n_chat!,
        n_words: lessonData.n_words!,
        n_content_mention: lessonData.n_content_mention!,
        n_question_engage: lessonData.n_question_engage!,
        n_gibber: lessonData.n_gibber!,
        n_words_lesson: lessonData.n_words_lesson!,
        resp_latency_unit: unitAvg.resp_latency_unit,
        screen_latency_unit: unitAvg.screen_latency_unit,
        m_chat: unitAvg.m_chat,
        m_words: unitAvg.m_words,
        m_content_mention: unitAvg.m_content_mention,
        m_question_engage: unitAvg.m_question_engage,
        m_gibber: unitAvg.m_gibber,
        n_words_unit: unitAvg.n_words_unit,
      });
    });
  });

  // Sort by student_id and lesson_id
  logfileData.sort((a, b) => {
    if (a.student_id !== b.student_id) {
      return a.student_id.localeCompare(b.student_id);
    }
    return a.lesson_id.localeCompare(b.lesson_id);
  });

  return logfileData;
};

// Lazy initialization to ensure studentData is loaded
let _logfileData: LogfileData[] | null = null;

export const getLogfileData = (): LogfileData[] => {
  if (_logfileData === null) {
    _logfileData = generateLogfileData();
  }
  return _logfileData;
};

export const logfileData: LogfileData[] = getLogfileData();

// Helper functions for data analysis
export const getLessonIds = (): string[] => {
  const data = getLogfileData();
  return Array.from(new Set(data.map(d => d.lesson_id))).sort();
};

export const getUnitIds = (): string[] => {
  const data = getLogfileData();
  const units = new Set<string>();
  data.forEach(d => {
    units.add(getUnitFromLesson(d.lesson_id));
  });
  return Array.from(units).sort();
};

export const getLogfileByStudent = (studentId: string): LogfileData[] => {
  const data = getLogfileData();
  return data.filter(d => d.student_id === studentId);
};

export const getLogfileByLesson = (lessonId: string): LogfileData[] => {
  const data = getLogfileData();
  return data.filter(d => d.lesson_id === lessonId);
};

export const getLogfileByUnit = (studentId: string, unit: string): LogfileData[] => {
  const data = getLogfileData();
  return data.filter(d => 
    d.student_id === studentId && d.lesson_id.startsWith(unit)
  );
};

export const getStudentLessonCount = (studentId: string): number => {
  const data = getLogfileData();
  return data.filter(d => d.student_id === studentId).length;
};

export const calculateLessonMean = (lessonId: string, field: keyof LogfileData): number => {
  const lessons = getLogfileByLesson(lessonId);
  const values = lessons.map(l => l[field] as number).filter(v => typeof v === 'number');
  if (values.length === 0) return 0;
  return Math.round(values.reduce((sum, val) => sum + val, 0) / values.length * 10) / 10;
};

export const getStudentProgress = (studentId: string) => {
  const studentLessons = getLogfileByStudent(studentId);
  const units = getUnitIds();
  
  return units.map(unit => {
    const unitLessons = studentLessons.filter(l => l.lesson_id.startsWith(unit));
    if (unitLessons.length === 0) return null;
    
    return {
      unit,
      lessonsCompleted: unitLessons.length,
      avgGrammarErrors: unitLessons[0].m_grammar,
      avgSpellingErrors: unitLessons[0].m_spelling,
      avgFlesch: unitLessons[0].flesch_unit,
      avgQuestions: unitLessons[0].m_question,
      avgConnections: unitLessons[0].m_connect,
      avgEpistemic: unitLessons[0].m_epistemic,
      avgRespLatency: unitLessons[0].resp_latency_unit,
      avgScreenLatency: unitLessons[0].screen_latency_unit,
      avgChat: unitLessons[0].m_chat,
      avgWords: unitLessons[0].m_words,
      avgContentMention: unitLessons[0].m_content_mention,
      avgQuestionEngage: unitLessons[0].m_question_engage,
      avgGibber: unitLessons[0].m_gibber,
      totalWordsUnit: unitLessons[0].n_words_unit,
    };
  }).filter(Boolean);
};
