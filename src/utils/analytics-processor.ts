import { chatLogsData } from '../data/chat-logs';

export interface ChatMessage {
  messageId: string;
  studentId: string;
  timestamp: string;
  content: string;
  indicators: {
    reasoning: string[];
    social: string[];
    language: string[];
    engagement: string[];
    sel: string[];
  };
}

export interface GroupData {
  groupId: string;
  members: Array<{
    studentId: string;
    name: string;
  }>;
  session: {
    startTime: string;
    endTime: string;
  };
  messages: ChatMessage[];
}

export interface AnalyticsData {
  reasoning: {
    questionAsking: { total: number; byStudent: Record<string, number> };
    logicalConnections: { total: number; byStudent: Record<string, number> };
    epistemicInstances: { total: number; byStudent: Record<string, number> };
  };
  socialInteraction: {
    acknowledgment: { total: number; byStudent: Record<string, number> };
    referentialLanguage: { total: number; byStudent: Record<string, number> };
    emojiUsage: { total: number; byStudent: Record<string, number> };
    profanity: { total: number };
  };
  languageQuality: {
    grammarErrors: { total: number; byStudent: Record<string, number> };
    spellingErrors: { total: number; byStudent: Record<string, number> };
  };
  engagement: {
    totalMessages: number;
    averageWordsPerMessage: number;
    averageResponseTime: number;
    contentMentions: number;
    byStudent: Record<string, {
      messages: number;
      avgWords: number;
      contentMentions: number;
    }>;
  };
  selSkills: {
    positiveInteractions: number;
    respectfulDisagreement: number;
    empathy: number;
    selfAwareness: number;
    mediation: number;
    gratitude: number;
    apology: number;
  };
}

// Process the chat data
export const processedData = chatLogsData as {
  metadata: any;
  groups: GroupData[];
  analytics: AnalyticsData;
};

// Calculate metrics for overview cards
export function calculateOverviewMetrics() {
  const analytics = processedData.analytics;
  const totalStudents = processedData.metadata.totalStudents;
  
  // Reasoning score (normalized to 0-10)
  const reasoningScore = ((
    analytics.reasoning.questionAsking.total +
    analytics.reasoning.logicalConnections.total +
    analytics.reasoning.epistemicInstances.total
  ) / totalStudents / 3 * 2).toFixed(1);
  
  // Social interaction score
  const socialScore = ((
    analytics.socialInteraction.acknowledgment.total +
    analytics.socialInteraction.referentialLanguage.total +
    analytics.socialInteraction.emojiUsage.total
  ) / totalStudents / 2).toFixed(1);
  
  // Language quality score (inverse of errors)
  const languageScore = Math.max(0, 10 - (
    analytics.languageQuality.grammarErrors.total +
    analytics.languageQuality.spellingErrors.total
  ) / totalStudents * 2).toFixed(1);
  
  // Engagement score
  const engagementScore = Math.min(10, (
    analytics.engagement.totalMessages / totalStudents * 2 +
    Math.min(5, analytics.engagement.averageWordsPerMessage / 10) +
    Math.max(0, 5 - analytics.engagement.averageResponseTime / 60)
  )).toFixed(1);
  
  // SEL skills score
  const selScore = ((
    analytics.selSkills.positiveInteractions +
    analytics.selSkills.respectfulDisagreement +
    analytics.selSkills.empathy +
    analytics.selSkills.selfAwareness +
    analytics.selSkills.mediation +
    analytics.selSkills.gratitude
  ) / totalStudents * 5).toFixed(1);
  
  return {
    reasoning: { value: `${reasoningScore}/10`, change: 12, trend: 'up' as const },
    social: { value: `${socialScore}/10`, change: -3, trend: 'down' as const },
    language: { value: `${languageScore}/10`, change: 5, trend: 'up' as const },
    engagement: { value: `${engagementScore}/10`, change: 15, trend: 'up' as const },
    sel: { value: `${selScore}/10`, change: 8, trend: 'up' as const }
  };
}

// Generate trend data for charts
export function generateTrendData() {
  // Simulate weekly progression based on current metrics
  const baseMetrics = calculateOverviewMetrics();
  const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'];
  
  const reasoningTrend = weeks.map((week, index) => ({
    week,
    questioning: Math.max(1, parseFloat(baseMetrics.reasoning.value) - (5-index) * 0.4 + Math.random() * 0.2),
    logical: Math.max(1, parseFloat(baseMetrics.reasoning.value) - (5-index) * 0.3 + Math.random() * 0.3),
    epistemic: Math.max(1, parseFloat(baseMetrics.reasoning.value) - (5-index) * 0.5 + Math.random() * 0.2)
  }));
  
  const socialTrend = weeks.map((week, index) => ({
    week,
    acknowledgment: Math.max(5, processedData.analytics.socialInteraction.acknowledgment.total - (5-index) * 3),
    referential: Math.max(2, processedData.analytics.socialInteraction.referentialLanguage.total - (5-index) * 2),
    emoji: Math.max(0, processedData.analytics.socialInteraction.emojiUsage.total - (5-index) * 1),
    profanity: Math.max(0, (5-index) * 0.3)
  }));
  
  const engagementTrend = weeks.map((week, index) => ({
    week,
    responseTime: Math.max(15, processedData.analytics.engagement.averageResponseTime * 60 + (5-index) * 5),
    chats: Math.max(10, processedData.analytics.engagement.totalMessages - (5-index) * 5),
    wordsPerChat: Math.max(10, processedData.analytics.engagement.averageWordsPerMessage - (5-index) * 3)
  }));
  
  return {
    reasoning: reasoningTrend,
    social: socialTrend,
    engagement: engagementTrend
  };
}

// Get language quality metrics
export function getLanguageMetrics() {
  const analytics = processedData.analytics;
  return [
    { 
      category: 'Grammar', 
      errors: analytics.languageQuality.grammarErrors.total,
      improvement: Math.max(20, 100 - analytics.languageQuality.grammarErrors.total * 8)
    },
    { 
      category: 'Spelling', 
      errors: analytics.languageQuality.spellingErrors.total,
      improvement: Math.max(30, 100 - analytics.languageQuality.spellingErrors.total * 10)
    },
    { 
      category: 'Lexical Diversity', 
      score: 7.5, 
      improvement: 75 
    },
    { 
      category: 'Readability', 
      score: 8.2, 
      improvement: 82 
    }
  ];
}

// Get SEL skills breakdown
export function getSELSkills() {
  const skills = processedData.analytics.selSkills;
  return [
    { skill: 'Self-Awareness', score: skills.selfAwareness * 2.7 },
    { skill: 'Self-Management', score: (skills.mediation + skills.respectfulDisagreement) * 3.9 },
    { skill: 'Social Awareness', score: skills.empathy * 8.5 },
    { skill: 'Relationship Skills', score: skills.positiveInteractions * 1.1 },
    { skill: 'Decision Making', score: (skills.respectfulDisagreement + skills.mediation) * 4.1 }
  ];
}

// Get individual student metrics
export function getStudentMetrics(studentId: string) {
  const analytics = processedData.analytics;
  
  return {
    reasoning: {
      questionAsking: analytics.reasoning.questionAsking.byStudent[studentId] || 0,
      logicalConnections: analytics.reasoning.logicalConnections.byStudent[studentId] || 0,
      epistemicInstances: analytics.reasoning.epistemicInstances.byStudent[studentId] || 0
    },
    social: {
      acknowledgment: analytics.socialInteraction.acknowledgment.byStudent[studentId] || 0,
      referential: analytics.socialInteraction.referentialLanguage.byStudent[studentId] || 0,
      emoji: analytics.socialInteraction.emojiUsage.byStudent[studentId] || 0
    },
    language: {
      grammarErrors: analytics.languageQuality.grammarErrors.byStudent[studentId] || 0,
      spellingErrors: analytics.languageQuality.spellingErrors.byStudent[studentId] || 0
    },
    engagement: analytics.engagement.byStudent[studentId] || {
      messages: 0,
      avgWords: 0,
      contentMentions: 0
    }
  };
}