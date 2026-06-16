import { studentData } from "./student-data";

export interface ChatMessage {
  message_id: string;
  student_id: string;
  group_id: string;
  teacher_id: string;
  lesson_id: string;
  timestamp: string;
  message_order: number;
  chat_text: string;
  tier1_code: string;
  tier2_code: string;
}

// Helper to get student's teacher and group assignment
const getStudentInfo = (studentId: string) => {
  const student = studentData.find(s => s.student_id === studentId);
  return {
    teacher_id: student?.teacher_id || "T01",
    group_id: `${student?.teacher_id || "T01"}_G${Math.floor(Math.random() * 10) + 1}`
  };
};

// Generate realistic chat conversations with SEL coding
const generateChatData = (): ChatMessage[] => {
  const messages: ChatMessage[] = [];
  let messageCounter = 1;
  
  // Sample of students for chat generation
  const chatStudents = studentData.slice(0, 40);
  
  // Group students by teacher
  const teacherGroups: { [key: string]: string[][] } = {};
  
  chatStudents.forEach((student, idx) => {
    const teacherId = student.teacher_id;
    if (!teacherGroups[teacherId]) {
      teacherGroups[teacherId] = [];
    }
    
    const groupIndex = Math.floor(idx / 3) % 4;
    if (!teacherGroups[teacherId][groupIndex]) {
      teacherGroups[teacherId][groupIndex] = [];
    }
    
    teacherGroups[teacherId][groupIndex].push(student.student_id);
  });
  
  // Sample conversations for different lessons
  const conversations = [
    // Conversation 1 - Self-awareness and emotion identification
    {
      lesson: "U01L1",
      exchanges: [
        { student_idx: 0, text: "hey everyone! how are you feeling about this activity?", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
        { student_idx: 1, text: "I'm kinda nervous 😅 not sure what to expect", tier1: "Self Awareness", tier2: "Emotion Identification" },
        { student_idx: 2, text: "same here, but let's try our best!", tier1: "Self Awareness", tier2: "Emotion Identification" },
        { student_idx: 0, text: "it's ok to feel nervous! we're all learning together", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
        { student_idx: 1, text: "thanks that makes me feel better", tier1: "Self Awareness", tier2: "Emotion Identification" }
      ]
    },
    // Conversation 2 - Self-management and focus
    {
      lesson: "U01L2",
      exchanges: [
        { student_idx: 0, text: "ok so what's the first step we need to do?", tier1: "Self Management", tier2: "Focus and Organization" },
        { student_idx: 1, text: "lol did you see that video last night", tier1: "Self Management", tier2: "Focus and Organization" },
        { student_idx: 2, text: "guys let's stay focused on the task", tier1: "Self Management", tier2: "Focus and Organization" },
        { student_idx: 1, text: "sorry you're right, let me read the instructions again", tier1: "Self Management", tier2: "Self-Monitoring / Metacognition" },
        { student_idx: 0, text: "good idea, I'll do that too", tier1: "Self Management", tier2: "Self-Monitoring / Metacognition" }
      ]
    },
    // Conversation 3 - Social awareness and norms
    {
      lesson: "U01L3",
      exchanges: [
        { student_idx: 0, text: "I think we should take turns sharing our ideas", tier1: "Social Awareness", tier2: "Understanding Social Norms" },
        { student_idx: 1, text: "yeah that's fair, who wants to go first?", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 2, text: "I can start. my idea is...", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 0, text: "that's a really good point!", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
        { student_idx: 1, text: "can you explain more about that part?", tier1: "Relationship Skills", tier2: "Communication and Collaboration" }
      ]
    },
    // Conversation 4 - Conflict resolution
    {
      lesson: "U02L1",
      exchanges: [
        { student_idx: 0, text: "I don't think that's the right answer", tier1: "Relationship Skills", tier2: "Conflict Resolution/Negotiation" },
        { student_idx: 1, text: "well I disagree, I think it makes sense", tier1: "Relationship Skills", tier2: "Conflict Resolution/Negotiation" },
        { student_idx: 2, text: "maybe we can both be right? let's look at it another way", tier1: "Relationship Skills", tier2: "Conflict Resolution/Negotiation" },
        { student_idx: 0, text: "ok that's a good compromise", tier1: "Relationship Skills", tier2: "Conflict Resolution/Negotiation" },
        { student_idx: 1, text: "yeah I can work with that", tier1: "Relationship Skills", tier2: "Conflict Resolution/Negotiation" }
      ]
    },
    // Conversation 5 - Leadership and group awareness
    {
      lesson: "U02L2",
      exchanges: [
        { student_idx: 0, text: "are we all on the same page?", tier1: "Relationship Skills", tier2: "Leadership and Group Awareness" },
        { student_idx: 1, text: "I'm still on question 2", tier1: "Relationship Skills", tier2: "Leadership and Group Awareness" },
        { student_idx: 2, text: "ok let's wait for everyone to catch up", tier1: "Relationship Skills", tier2: "Leadership and Group Awareness" },
        { student_idx: 0, text: "does anyone need help?", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 1, text: "I'm good now, thanks for checking", tier1: "Relationship Skills", tier2: "Positive Relationship Building" }
      ]
    },
    // Conversation 6 - Emotion regulation
    {
      lesson: "U02L3",
      exchanges: [
        { student_idx: 0, text: "this is so frustrating!", tier1: "Self Awareness", tier2: "Emotion Identification" },
        { student_idx: 1, text: "take a deep breath, we can figure this out", tier1: "Self Management", tier2: "Emotion and Impulse Regulation" },
        { student_idx: 2, text: "yeah let's break it down into smaller steps", tier1: "Self Management", tier2: "Focus and Organization" },
        { student_idx: 0, text: "ok you're right, I need to calm down", tier1: "Self Management", tier2: "Emotion and Impulse Regulation" },
        { student_idx: 1, text: "we've got this!", tier1: "Relationship Skills", tier2: "Positive Relationship Building" }
      ]
    },
    // Conversation 7 - Metacognition
    {
      lesson: "U03L1",
      exchanges: [
        { student_idx: 0, text: "wait I think I misunderstood the question", tier1: "Self Management", tier2: "Self-Monitoring / Metacognition" },
        { student_idx: 1, text: "what part confused you?", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 0, text: "I thought it was asking about X but it's actually about Y", tier1: "Self Management", tier2: "Self-Monitoring / Metacognition" },
        { student_idx: 2, text: "oh I see what you mean now", tier1: "Self Management", tier2: "Self-Monitoring / Metacognition" },
        { student_idx: 1, text: "let me re-read it too", tier1: "Self Management", tier2: "Self-Monitoring / Metacognition" }
      ]
    },
    // Conversation 8 - Positive sentiment
    {
      lesson: "U03L2",
      exchanges: [
        { student_idx: 0, text: "great job everyone! 🎉", tier1: "Social Interaction", tier2: "Sentiment analysis" },
        { student_idx: 1, text: "we make a good team", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
        { student_idx: 2, text: "I'm proud of what we accomplished", tier1: "Self Awareness", tier2: "Emotion Identification" },
        { student_idx: 0, text: "same! this was actually fun", tier1: "Social Interaction", tier2: "Sentiment analysis" },
        { student_idx: 1, text: "looking forward to the next one", tier1: "Social Interaction", tier2: "Sentiment analysis" }
      ]
    },
    // Conversation 9 - Seeking help
    {
      lesson: "U03L3",
      exchanges: [
        { student_idx: 0, text: "I'm stuck, can someone help me understand this?", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 1, text: "sure! which part?", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 0, text: "the part about perspective taking", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 2, text: "I think it means trying to see things from another person's view", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 0, text: "oh that makes sense! thank you", tier1: "Relationship Skills", tier2: "Positive Relationship Building" }
      ]
    },
    // Conversation 10 - Building on ideas
    {
      lesson: "U04L1",
      exchanges: [
        { student_idx: 0, text: "what if we approach it this way?", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 1, text: "that's good! and we could also add...", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 2, text: "I like where this is going", tier1: "Social Interaction", tier2: "Sentiment analysis" },
        { student_idx: 0, text: "so we're combining both our ideas?", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 1, text: "exactly! teamwork makes it better", tier1: "Relationship Skills", tier2: "Positive Relationship Building" }
      ]
    },
    // Conversation 11 - Apologizing
    {
      lesson: "U04L2",
      exchanges: [
        { student_idx: 0, text: "sorry I was late getting started today", tier1: "Relationship Skills", tier2: "Conflict Resolution/Negotiation" },
        { student_idx: 1, text: "no worries, glad you're here now", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
        { student_idx: 2, text: "let's catch you up quickly", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 0, text: "thanks for being patient with me", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
        { student_idx: 1, text: "of course! we're a team", tier1: "Relationship Skills", tier2: "Positive Relationship Building" }
      ]
    },
    // Conversation 12 - Diversity awareness
    {
      lesson: "U04L3",
      exchanges: [
        { student_idx: 0, text: "everyone has different ways of thinking about this", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
        { student_idx: 1, text: "yeah and that's what makes our group strong", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
        { student_idx: 2, text: "I learned something new from both of you", tier1: "Social Interaction", tier2: "Sentiment analysis" },
        { student_idx: 0, text: "same! different perspectives help us understand better", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
        { student_idx: 1, text: "exactly!", tier1: "Social Interaction", tier2: "Sentiment analysis" }
      ]
    },
    // Conversation 13 - Managing impulses (with inappropriate behavior)
    {
      lesson: "U05L1",
      exchanges: [
        { student_idx: 0, text: "this is dumb", tier1: "Self Management", tier2: "Emotion and Impulse Regulation" },
        { student_idx: 1, text: "let's stay positive and try to work through it", tier1: "Self Management", tier2: "Emotion and Impulse Regulation" },
        { student_idx: 0, text: "you're right sorry, I shouldn't have said that", tier1: "Self Management", tier2: "Emotion and Impulse Regulation" },
        { student_idx: 2, text: "it's ok, we all get frustrated sometimes", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
        { student_idx: 0, text: "let me start over with a better attitude", tier1: "Self Management", tier2: "Emotion and Impulse Regulation" }
      ]
    },
    // Conversation 14 - Checking in emotionally
    {
      lesson: "U05L2",
      exchanges: [
        { student_idx: 0, text: "you seem quiet today, everything ok?", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 1, text: "yeah just having a rough day", tier1: "Self Awareness", tier2: "Emotion Identification" },
        { student_idx: 2, text: "we're here if you need anything", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
        { student_idx: 1, text: "thanks, I appreciate that 💙", tier1: "Self Awareness", tier2: "Emotion Identification" },
        { student_idx: 0, text: "let's do our best together", tier1: "Relationship Skills", tier2: "Positive Relationship Building" }
      ]
    },
    // Conversation 15 - Role negotiation
    {
      lesson: "U05L3",
      exchanges: [
        { student_idx: 0, text: "who wants to be the note taker?", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 1, text: "I can do that if someone else wants to present", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 2, text: "I'll present! I'm comfortable with that", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 0, text: "perfect! I'll help organize our ideas then", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
        { student_idx: 1, text: "sounds like a plan", tier1: "Relationship Skills", tier2: "Communication and Collaboration" }
      ]
    }
  ];
  
  // Generate messages across different groups and lessons
  Object.entries(teacherGroups).forEach(([teacherId, groups]) => {
    groups.forEach((groupStudents, groupIdx) => {
      const groupId = `${teacherId}_G${groupIdx + 1}`;
      
      // Use different conversations for different groups
      const conversationSet = conversations.slice(groupIdx * 3, groupIdx * 3 + 3);
      
      conversationSet.forEach((conversation) => {
        const lessonId = conversation.lesson;
        const baseTime = new Date(2024, 8, Math.floor(Math.random() * 30) + 1, 9, 0, 0);
        
        conversation.exchanges.forEach((exchange, msgIdx) => {
          const studentId = groupStudents[exchange.student_idx % groupStudents.length];
          if (!studentId) return;
          
          const timestamp = new Date(baseTime.getTime() + msgIdx * 60000); // 1 min apart
          
          messages.push({
            message_id: `MSG${messageCounter.toString().padStart(6, '0')}`,
            student_id: studentId,
            group_id: groupId,
            teacher_id: teacherId,
            lesson_id: lessonId,
            timestamp: timestamp.toISOString(),
            message_order: msgIdx + 1,
            chat_text: exchange.text,
            tier1_code: exchange.tier1,
            tier2_code: exchange.tier2
          });
          
          messageCounter++;
        });
      });
    });
  });
  
  // Add more varied conversations across all lessons
  const additionalConversations = [
    // U06 conversations
    { lesson: "U06L1", student_idx: 0, text: "I think this connects to what we learned last week", tier1: "Self Management", tier2: "Self-Monitoring / Metacognition" },
    { lesson: "U06L1", student_idx: 1, text: "oh yeah! good connection", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
    { lesson: "U06L2", student_idx: 0, text: "should we divide this up or work together?", tier1: "Relationship Skills", tier2: "Leadership and Group Awareness" },
    { lesson: "U06L2", student_idx: 1, text: "let's work together, it's more fun that way", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
    { lesson: "U06L3", student_idx: 0, text: "I'm feeling more confident about this now", tier1: "Self Awareness", tier2: "Emotion Identification" },
    { lesson: "U06L3", student_idx: 1, text: "me too! practice helps", tier1: "Self Awareness", tier2: "Emotion Identification" },
    
    // U07 conversations
    { lesson: "U07L1", student_idx: 0, text: "wait let me think about this for a sec", tier1: "Self Management", tier2: "Emotion and Impulse Regulation" },
    { lesson: "U07L1", student_idx: 1, text: "take your time!", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
    { lesson: "U07L2", student_idx: 0, text: "can we go back and review that part?", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
    { lesson: "U07L2", student_idx: 1, text: "sure, which section?", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
    { lesson: "U07L3", student_idx: 0, text: "I really enjoy working with you all", tier1: "Social Interaction", tier2: "Sentiment analysis" },
    { lesson: "U07L3", student_idx: 1, text: "same here! best group 😊", tier1: "Social Interaction", tier2: "Sentiment analysis" },
    
    // U08 conversations
    { lesson: "U08L1", student_idx: 0, text: "everyone clear on the instructions?", tier1: "Relationship Skills", tier2: "Leadership and Group Awareness" },
    { lesson: "U08L1", student_idx: 1, text: "yes, let's get started", tier1: "Self Management", tier2: "Focus and Organization" },
    { lesson: "U08L2", student_idx: 0, text: "sorry I got distracted", tier1: "Self Management", tier2: "Self-Monitoring / Metacognition" },
    { lesson: "U08L2", student_idx: 1, text: "no problem, let's refocus", tier1: "Self Management", tier2: "Focus and Organization" },
    { lesson: "U08L3", student_idx: 0, text: "I see what you mean now", tier1: "Self Management", tier2: "Self-Monitoring / Metacognition" },
    { lesson: "U08L3", student_idx: 1, text: "glad I could help clarify", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
    
    // U09 conversations
    { lesson: "U09L1", student_idx: 0, text: "this is challenging but interesting", tier1: "Self Awareness", tier2: "Emotion Identification" },
    { lesson: "U09L1", student_idx: 1, text: "agreed! I like the challenge", tier1: "Social Interaction", tier2: "Sentiment analysis" },
    { lesson: "U09L2", student_idx: 0, text: "should we check our work before moving on?", tier1: "Self Management", tier2: "Self-Monitoring / Metacognition" },
    { lesson: "U09L2", student_idx: 1, text: "good idea, better to be sure", tier1: "Self Management", tier2: "Focus and Organization" },
    { lesson: "U09L3", student_idx: 0, text: "you explained that really well", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
    { lesson: "U09L3", student_idx: 1, text: "thanks! happy to help", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
    
    // U10 conversations
    { lesson: "U10L1", student_idx: 0, text: "I respectfully disagree with that approach", tier1: "Relationship Skills", tier2: "Conflict Resolution/Negotiation" },
    { lesson: "U10L1", student_idx: 1, text: "that's fair, what's your idea?", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
    { lesson: "U10L2", student_idx: 0, text: "we need to stay organized or we'll run out of time", tier1: "Self Management", tier2: "Focus and Organization" },
    { lesson: "U10L2", student_idx: 1, text: "you're right, let's make a quick plan", tier1: "Self Management", tier2: "Focus and Organization" },
    { lesson: "U10L3", student_idx: 0, text: "great teamwork today everyone!", tier1: "Social Interaction", tier2: "Sentiment analysis" },
    { lesson: "U10L3", student_idx: 1, text: "we're getting really good at this", tier1: "Social Interaction", tier2: "Sentiment analysis" },
    
    // U11 conversations
    { lesson: "U11L1", student_idx: 0, text: "is everyone ready to move forward?", tier1: "Relationship Skills", tier2: "Leadership and Group Awareness" },
    { lesson: "U11L1", student_idx: 1, text: "just need one more minute", tier1: "Social Awareness", tier2: "Understanding Social Norms" },
    { lesson: "U11L2", student_idx: 0, text: "let's make sure we understand each other", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
    { lesson: "U11L2", student_idx: 1, text: "yes, communication is key", tier1: "Social Awareness", tier2: "Understanding Social Norms" },
    { lesson: "U11L3", student_idx: 0, text: "I'm feeling overwhelmed", tier1: "Self Awareness", tier2: "Emotion Identification" },
    { lesson: "U11L3", student_idx: 1, text: "let's break it into smaller parts", tier1: "Relationship Skills", tier2: "Communication and Collaboration" },
    
    // U12 conversations - final unit
    { lesson: "U12L1", student_idx: 0, text: "can't believe this is our last unit", tier1: "Self Awareness", tier2: "Emotion Identification" },
    { lesson: "U12L1", student_idx: 1, text: "I know! we've learned so much", tier1: "Social Interaction", tier2: "Sentiment analysis" },
    { lesson: "U12L2", student_idx: 0, text: "let's finish strong!", tier1: "Self Management", tier2: "Focus and Organization" },
    { lesson: "U12L2", student_idx: 1, text: "absolutely! we've got this", tier1: "Social Interaction", tier2: "Sentiment analysis" },
    { lesson: "U12L3", student_idx: 0, text: "thanks for being such great teammates", tier1: "Relationship Skills", tier2: "Positive Relationship Building" },
    { lesson: "U12L3", student_idx: 1, text: "you too! this was a great experience", tier1: "Relationship Skills", tier2: "Positive Relationship Building" }
  ];
  
  // Add additional messages to fill out the dataset
  Object.entries(teacherGroups).forEach(([teacherId, groups]) => {
    groups.forEach((groupStudents, groupIdx) => {
      const groupId = `${teacherId}_G${groupIdx + 1}`;
      
      additionalConversations.forEach((msg) => {
        const studentId = groupStudents[msg.student_idx % groupStudents.length];
        if (!studentId) return;
        
        const baseTime = new Date(2024, 8, Math.floor(Math.random() * 30) + 1, 9, 30, 0);
        
        messages.push({
          message_id: `MSG${messageCounter.toString().padStart(6, '0')}`,
          student_id: studentId,
          group_id: groupId,
          teacher_id: teacherId,
          lesson_id: msg.lesson,
          timestamp: baseTime.toISOString(),
          message_order: 1,
          chat_text: msg.text,
          tier1_code: msg.tier1,
          tier2_code: msg.tier2
        });
        
        messageCounter++;
      });
    });
  });
  
  return messages.sort((a, b) => 
    a.lesson_id.localeCompare(b.lesson_id) || 
    a.group_id.localeCompare(b.group_id) || 
    a.message_order - b.message_order
  );
};

export const chatData = generateChatData();

// Helper functions for filtering and analysis
export const getChatsByLesson = (lessonId: string): ChatMessage[] => {
  return chatData.filter(msg => msg.lesson_id === lessonId);
};

export const getChatsByGroup = (groupId: string): ChatMessage[] => {
  return chatData.filter(msg => msg.group_id === groupId);
};

export const getChatsByStudent = (studentId: string): ChatMessage[] => {
  return chatData.filter(msg => msg.student_id === studentId);
};

export const getChatsByTeacher = (teacherId: string): ChatMessage[] => {
  return chatData.filter(msg => msg.teacher_id === teacherId);
};

export const getChatsByTier1Code = (tier1Code: string): ChatMessage[] => {
  return chatData.filter(msg => msg.tier1_code === tier1Code);
};

export const getChatsByTier2Code = (tier2Code: string): ChatMessage[] => {
  return chatData.filter(msg => msg.tier2_code === tier2Code);
};

export const getUniqueGroups = (): string[] => {
  return Array.from(new Set(chatData.map(msg => msg.group_id))).sort();
};

export const getUniqueTier1Codes = (): string[] => {
  return Array.from(new Set(chatData.map(msg => msg.tier1_code))).sort();
};

export const getUniqueTier2Codes = (): string[] => {
  return Array.from(new Set(chatData.map(msg => msg.tier2_code))).sort();
};

// Get coding frequency statistics
export const getCodingFrequency = (teacherId?: string) => {
  const messages = teacherId ? getChatsByTeacher(teacherId) : chatData;
  
  const tier1Counts: { [key: string]: number } = {};
  const tier2Counts: { [key: string]: number } = {};
  
  messages.forEach(msg => {
    tier1Counts[msg.tier1_code] = (tier1Counts[msg.tier1_code] || 0) + 1;
    tier2Counts[msg.tier2_code] = (tier2Counts[msg.tier2_code] || 0) + 1;
  });
  
  return { tier1Counts, tier2Counts };
};
