import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDown, ChevronRight } from "lucide-react";

type TopLevelConstruct = "engagement" | "collaboration-sel" | "sel-skills" | null;
type EngagementConstruct = "language-quality" | "reasoning" | "lesson-effort" | null;
type CollaborationSELConstruct = "self-awareness" | "self-management" | "social-awareness" | "social-interaction" | "relationship-skills" | null;
type SELSkillsConstruct = "sel-self-awareness" | "sel-self-management" | "sel-social-awareness" | "sel-relationship-skills" | null;

export function LogicModel() {
  const [expandedTopLevel, setExpandedTopLevel] = useState<TopLevelConstruct>(null);
  const [expandedEngagementConstruct, setExpandedEngagementConstruct] = useState<EngagementConstruct>(null);
  const [expandedCollaborationSELConstruct, setExpandedCollaborationSELConstruct] = useState<CollaborationSELConstruct>(null);
  const [expandedSELSkillsConstruct, setExpandedSELSkillsConstruct] = useState<SELSkillsConstruct>(null);

  const handleTopLevelClick = (construct: TopLevelConstruct) => {
    if (expandedTopLevel === construct) {
      setExpandedTopLevel(null);
      setExpandedEngagementConstruct(null);
      setExpandedCollaborationSELConstruct(null);
      setExpandedSELSkillsConstruct(null);
    } else {
      setExpandedTopLevel(construct);
      setExpandedEngagementConstruct(null);
      setExpandedCollaborationSELConstruct(null);
      setExpandedSELSkillsConstruct(null);
    }
  };

  const handleEngagementConstructClick = (construct: EngagementConstruct) => {
    if (expandedEngagementConstruct === construct) {
      setExpandedEngagementConstruct(null);
    } else {
      setExpandedEngagementConstruct(construct);
    }
  };

  const handleCollaborationSELConstructClick = (construct: CollaborationSELConstruct) => {
    if (expandedCollaborationSELConstruct === construct) {
      setExpandedCollaborationSELConstruct(null);
    } else {
      setExpandedCollaborationSELConstruct(construct);
    }
  };

  const handleSELSkillsConstructClick = (construct: SELSkillsConstruct) => {
    if (expandedSELSkillsConstruct === construct) {
      setExpandedSELSkillsConstruct(null);
    } else {
      setExpandedSELSkillsConstruct(construct);
    }
  };

  const engagementIndicators = {
    "language-quality": [
      { name: "Grammar errors", tooltip: "Total number of errors (Grammar checker)" },
      { name: "Spelling errors", tooltip: "Total number of errors (Spelling checker)" },
      { name: "Readability", tooltip: "Flesch reading ease (textstat)" }
    ],
    "reasoning": [
      { name: "Question asking frequency", tooltip: "Who, what, where... (Regular Expression)" },
      { name: "Logical connectiveness freq.", tooltip: "If, therefore, because... (Regular Expression)" },
      { name: "Epistemic instance", tooltip: "Words/phrases reflecting speaker's opinion (Regular Expression)" }
    ],
    "lesson-effort": [
      { name: "Response latency", tooltip: "Latency after preceding chat (Logfiles)" },
      { name: "Screen advance latency", tooltip: "Latency of advance after all other group members have clicked to next screen (Logfiles)" },
      { name: "Number of chats", tooltip: "Number of chat turns per session (Logfiles)" },
      { name: "Total number of words", tooltip: "Total number of words per chat (Logfiles)" },
      { name: "Average words per chat", tooltip: "Average words per chat turn (Logfiles)" },
      { name: "Direct mention of lesson content", tooltip: "[Keyword list] (Sentence matching via vector)" },
      { name: "Question engagement", tooltip: "Responds plausibly to lesson questions (Response coding (Human | trained LLM))" },
      { name: "Frequency of gibberish", tooltip: "[Gibberish detector] (Regular Expression - GitHub)" }
    ]
  };

  const collaborationSELIndicators = {
    "self-awareness": [
      { name: "Emotion Identification", tooltip: "Uses emotion words, emojis, or descriptive language to express feelings (Conversation coding (Human | trained LLM))" }
    ],
    "self-management": [
      { name: "Emotion and Impulse Regulation", tooltip: "Manages emotional reactions and impulses to remain calm, composed, and appropriate in social situations; Pauses before responding; avoids reactive or inappropriate comments; Uses strategies to manage stress or frustration; use of inappropriate communication; Language or content that is offensive, unsafe, or violates norms (negative; reverse coded) (Conversation coding (Human | trained LLM))" },
      { name: "Focus and Organization", tooltip: "Stays focused on tasks, avoids distractions, and uses strategies to stay organized and complete goals; supports plans or structures to stay on task; Strategic action to maintain or regain focus and task structure; Off-Topic Chat - Comments unrelated to the SEL activity or prompt, messing around (negative; reverse coded) (Conversation coding (Human | trained LLM))" },
      { name: "Self-Monitoring / Metacognition", tooltip: "Reflects on own behavior, focus, or emotional state in real time; acknowledge the state of understanding; corrections (Conversation coding (Human | trained LLM))" }
    ],
    "social-awareness": [
      { name: "Understanding Social Norms", tooltip: "References appropriate behavior in group settings; Awareness of expected group behavior or etiquette (e.g., not interrupting, taking turns); understands social expectations to navigate social environments; responses that acknowledge awareness of expected group behaviors (Conversation coding (Human | trained LLM))" }
    ],
    "social-interaction": [
      { name: "Sentiment analysis", tooltip: "[Word list; detector] (Conversation coding (Human | trained LLM))" }
    ],
    "relationship-skills": [
      { name: "Positive Relationship Building", tooltip: "Uses friendly, inclusive language; initiates or maintains connection; Building rapport, warmth, and group cohesion; express gratitude; Acknowledges or respects different backgrounds, avoids stereotypes; pleasantries; praising teammates (Conversation coding (Human | trained LLM))" },
      { name: "Communication and Collaboration", tooltip: "Builds on or asks for others' ideas, negotiates roles, and constructs solutions; share or expand ideas clearly; uses respectful tone; clarifies misunderstandings; Asks for or provides support, clarification, or encouragement; Mentions or seeks help from peers, teachers, or resources (Conversation coding (Human | trained LLM))" },
      { name: "Conflict Resolution/Negotiation", tooltip: "Express agreement; express disagreement; Addresses disagreements calmly, apologizes, seeks compromise (resolve conflict) (Conversation coding (Human | trained LLM))" },
      { name: "Leadership and Group Awareness", tooltip: "Guides group process, encourages participation, models positive behavior; monitors group progress, attendance to peer behavior; checks if group is on task; acknowledges the state of the group; reporting actions (Conversation coding (Human | trained LLM))" }
    ]
  };

  const selSkillsIndicators = {
    "sel-self-awareness": [
      { name: "Emotion Identification", tooltip: "Uses emotion words, emojis, or descriptive language to express feelings (Response coding (Human | trained LLM))" },
      { name: "Accurate Self-Perception", tooltip: "Describes personal strengths, challenges, or tendencies with insight (Response coding (Human | trained LLM))" },
      { name: "Self-Efficacy", tooltip: "Demonstrates belief in their ability to influence outcomes, contribute, or succeed (Response coding (Human | trained LLM))" }
    ],
    "sel-self-management": [
      { name: "Emotion and Impulse Regulation", tooltip: "Manages emotional reactions and impulses to remain calm, composed, and appropriate in social situations; Pauses before responding; avoids reactive or inappropriate comments; Uses strategies to manage stress or frustration; use of inappropriate communication; Language or content that is offensive, unsafe, or violates norms (negative; reverse coded) (Response coding (Human | trained LLM))" },
      { name: "Focus and Organization", tooltip: "Stays focused on tasks, avoids distractions, and uses strategies to stay organized and complete goals; suggests plans or structures to stay on task; Strategic action to maintain or regain focus and task structure; Off-Topic Chat - Comments unrelated to the SEL activity or prompt, messing around (negative; reverse coded) (Response coding (Human | trained LLM))" },
      { name: "Motivation and Goal Orientation", tooltip: "Demonstrates internal drive to improve and articulates specific goals or intentions for growth; Expresses desire to improve or succeed (Response coding (Human | trained LLM))" },
      { name: "Self-Monitoring / Metacognition", tooltip: "Reflects on own behavior, focus, or emotional state in real time; acknowledge the state of understanding; self corrections (Response coding (Human | trained LLM))" }
    ],
    "sel-social-awareness": [
      { name: "Perspective-Taking", tooltip: "Acknowledges or considers others' viewpoints and feelings; empathy and compassion for others (Response coding (Human | trained LLM))" },
      { name: "Understanding Social Norms", tooltip: "References appropriate behavior in group settings; Awareness of expected group behavior or etiquette (e.g., not interrupting, taking turns); understands social expectations to navigate social environments; responses that acknowledge awareness of expected group behaviors (Response coding (Human | trained LLM))" }
    ],
    "sel-relationship-skills": [
      { name: "Advocacy for Others", tooltip: "Actively stands up for peers, promotes fairness or inclusion; could be in response to exclusion, unfairness or silence (Response coding (Human | trained LLM))" },
      { name: "Ethical and Value-Based Reasoning", tooltip: "Considers fairness, honesty, or consequences of actions; Mentions personal or group values guiding decisions (Response coding (Human | trained LLM))" },
      { name: "Consequence Evaluation", tooltip: "Reflects on impact of actions on self or others (Response coding (Human | trained LLM))" },
      { name: "Making Safe and Respectful Choices", tooltip: "Chooses actions that promote safety, respect, or well-being (Response coding (Human | trained LLM))" }
    ]
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Learning Analytics Logic Model</CardTitle>
        <p className="text-muted-foreground">
          Visual hierarchy showing the relationship between constructs and their measurable indicators
        </p>
      </CardHeader>
      <CardContent className="p-8">
        <TooltipProvider>
          <div className="flex flex-col items-center">
            {/* Top Level - Engagement, Collaboration in SEL, and SEL Skills */}
            <div className="grid grid-cols-3 gap-6 mb-8 w-full max-w-4xl">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => handleTopLevelClick("engagement")}
                    className={`${
                      expandedTopLevel === null || expandedTopLevel === "engagement"
                        ? "bg-slate-700 hover:bg-slate-600"
                        : "bg-slate-400 hover:bg-slate-500"
                    } text-white px-8 py-6 rounded-lg shadow-md text-center transition-colors cursor-pointer flex items-center justify-center gap-2`}
                  >
                    <h3 className="text-xl">Engagement</h3>
                    {expandedTopLevel === "engagement" ? (
                      <ChevronDown className="h-5 w-5" />
                    ) : (
                      <ChevronRight className="h-5 w-5" />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Insight: How are students engaging with the lesson content and question?</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => handleTopLevelClick("collaboration-sel")}
                    className={`${
                      expandedTopLevel === null || expandedTopLevel === "collaboration-sel"
                        ? "bg-slate-700 hover:bg-slate-600"
                        : "bg-slate-400 hover:bg-slate-500"
                    } text-white px-8 py-6 rounded-lg shadow-md text-center transition-colors cursor-pointer flex items-center justify-center gap-2`}
                  >
                    <h3 className="text-xl">Collaboration in SEL</h3>
                    {expandedTopLevel === "collaboration-sel" ? (
                      <ChevronDown className="h-5 w-5" />
                    ) : (
                      <ChevronRight className="h-5 w-5" />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Insight: Is there evidence of SEL Skills during small-group collaboration? Do the measures of SEL-aligned collaboration correlate with measures of SEL Skills?</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => handleTopLevelClick("sel-skills")}
                    className={`${
                      expandedTopLevel === null || expandedTopLevel === "sel-skills"
                        ? "bg-slate-700 hover:bg-slate-600"
                        : "bg-slate-400 hover:bg-slate-500"
                    } text-white px-8 py-6 rounded-lg shadow-md text-center transition-colors cursor-pointer flex items-center justify-center gap-2`}
                  >
                    <h3 className="text-xl">SEL Skills</h3>
                    {expandedTopLevel === "sel-skills" ? (
                      <ChevronDown className="h-5 w-5" />
                    ) : (
                      <ChevronRight className="h-5 w-5" />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Insight: Do self-reported measures of SEL skills in lessons and correlate with other self-report data on SEL skills? To what extent are the lesson self-report and question items valid measures of SEL skills, particularly for measuring student SEL ability over the course of the curriculum?</p>
                </TooltipContent>
              </Tooltip>
            </div>

            {/* Engagement Branch */}
            <AnimatePresence>
              {expandedTopLevel === "engagement" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full"
                >
                  <div className="grid grid-cols-3 gap-8 w-full max-w-4xl mx-auto mb-8">
                    <div className="flex flex-col items-center space-y-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => handleEngagementConstructClick("language-quality")}
                            className={`${
                              expandedEngagementConstruct === null || expandedEngagementConstruct === "language-quality"
                                ? "bg-slate-700 hover:bg-slate-600"
                                : "bg-slate-400 hover:bg-slate-500"
                            } text-white px-6 py-5 rounded-lg shadow-md w-full text-center transition-colors cursor-pointer flex items-center justify-center gap-2`}
                          >
                            <h4>Language Quality</h4>
                            {expandedEngagementConstruct === "language-quality" ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Insight: Is text-based input is appropriate for students?</p>
                        </TooltipContent>
                      </Tooltip>

                      <AnimatePresence>
                        {expandedEngagementConstruct === "language-quality" && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-full space-y-4"
                          >
                            {engagementIndicators["language-quality"].map((indicator, idx) => (
                              <Tooltip key={indicator.name}>
                                <TooltipTrigger asChild>
                                  <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-slate-700 text-white px-4 py-3 rounded-lg shadow text-center w-full text-sm cursor-help"
                                  >
                                    {indicator.name}
                                  </motion.div>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>{indicator.tooltip}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="flex flex-col items-center space-y-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => handleEngagementConstructClick("reasoning")}
                            className={`${
                              expandedEngagementConstruct === null || expandedEngagementConstruct === "reasoning"
                                ? "bg-slate-700 hover:bg-slate-600"
                                : "bg-slate-400 hover:bg-slate-500"
                            } text-white px-6 py-5 rounded-lg shadow-md w-full text-center transition-colors cursor-pointer flex items-center justify-center gap-2`}
                          >
                            <h4>Reasoning</h4>
                            {expandedEngagementConstruct === "reasoning" ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Insight: To what extent do students think through lesson material? Which lessons systematically produce more or fewer, complex or simple, reasoning examples among students?</p>
                        </TooltipContent>
                      </Tooltip>

                      <AnimatePresence>
                        {expandedEngagementConstruct === "reasoning" && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-full space-y-4"
                          >
                            {engagementIndicators["reasoning"].map((indicator, idx) => (
                              <Tooltip key={indicator.name}>
                                <TooltipTrigger asChild>
                                  <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-slate-700 text-white px-4 py-3 rounded-lg shadow text-center w-full text-sm cursor-help"
                                  >
                                    {indicator.name}
                                  </motion.div>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>{indicator.tooltip}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="flex flex-col items-center space-y-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => handleEngagementConstructClick("lesson-effort")}
                            className={`${
                              expandedEngagementConstruct === null || expandedEngagementConstruct === "lesson-effort"
                                ? "bg-slate-700 hover:bg-slate-600"
                                : "bg-slate-400 hover:bg-slate-500"
                            } text-white px-6 py-5 rounded-lg shadow-md w-full text-center transition-colors cursor-pointer flex items-center justify-center gap-2`}
                          >
                            <h4>Lesson Effort</h4>
                            {expandedEngagementConstruct === "lesson-effort" ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Insight: Do any of these proxies for effort correlate with SEL or academic measures? Are their differences among student groups (e.g., demographics) or classroom group composition (e.g., correlations with collaboration)?</p>
                        </TooltipContent>
                      </Tooltip>

                      <AnimatePresence>
                        {expandedEngagementConstruct === "lesson-effort" && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-full space-y-4"
                          >
                            {engagementIndicators["lesson-effort"].map((indicator, idx) => (
                              <Tooltip key={indicator.name}>
                                <TooltipTrigger asChild>
                                  <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-slate-700 text-white px-4 py-3 rounded-lg shadow text-center w-full text-sm cursor-help"
                                  >
                                    {indicator.name}
                                  </motion.div>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>{indicator.tooltip}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Collaboration in SEL Branch */}
            <AnimatePresence>
              {expandedTopLevel === "collaboration-sel" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full"
                >
                  <div className="grid grid-cols-5 gap-4 w-full max-w-6xl mx-auto mb-8">
                    <div className="flex flex-col items-center space-y-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => handleCollaborationSELConstructClick("self-awareness")}
                            className={`${
                              expandedCollaborationSELConstruct === null || expandedCollaborationSELConstruct === "self-awareness"
                                ? "bg-slate-700 hover:bg-slate-600"
                                : "bg-slate-400 hover:bg-slate-500"
                            } text-white px-4 py-5 rounded-lg shadow-md w-full text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-2`}
                          >
                            <h4 className="text-sm">Self-Awareness</h4>
                            {expandedCollaborationSELConstruct === "self-awareness" ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Insight: Can students identify and understand their own emotions and thoughts?</p>
                        </TooltipContent>
                      </Tooltip>

                      <AnimatePresence>
                        {expandedCollaborationSELConstruct === "self-awareness" && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-full space-y-4"
                          >
                            {collaborationSELIndicators["self-awareness"].map((indicator, idx) => (
                              <Tooltip key={indicator.name}>
                                <TooltipTrigger asChild>
                                  <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-slate-700 text-white px-4 py-3 rounded-lg shadow text-center w-full text-sm cursor-help"
                                  >
                                    {indicator.name}
                                  </motion.div>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-md">
                                  <p>{indicator.tooltip}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="flex flex-col items-center space-y-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => handleCollaborationSELConstructClick("self-management")}
                            className={`${
                              expandedCollaborationSELConstruct === null || expandedCollaborationSELConstruct === "self-management"
                                ? "bg-slate-700 hover:bg-slate-600"
                                : "bg-slate-400 hover:bg-slate-500"
                            } text-white px-4 py-5 rounded-lg shadow-md w-full text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-2`}
                          >
                            <h4 className="text-sm">Self-Management</h4>
                            {expandedCollaborationSELConstruct === "self-management" ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Insight: Can students regulate their emotions, thoughts, and behaviors in different situations?</p>
                        </TooltipContent>
                      </Tooltip>

                      <AnimatePresence>
                        {expandedCollaborationSELConstruct === "self-management" && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-full space-y-4"
                          >
                            {collaborationSELIndicators["self-management"].map((indicator, idx) => (
                              <Tooltip key={indicator.name}>
                                <TooltipTrigger asChild>
                                  <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-slate-700 text-white px-4 py-3 rounded-lg shadow text-center w-full text-sm cursor-help"
                                  >
                                    {indicator.name}
                                  </motion.div>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-md">
                                  <p>{indicator.tooltip}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="flex flex-col items-center space-y-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => handleCollaborationSELConstructClick("social-awareness")}
                            className={`${
                              expandedCollaborationSELConstruct === null || expandedCollaborationSELConstruct === "social-awareness"
                                ? "bg-slate-700 hover:bg-slate-600"
                                : "bg-slate-400 hover:bg-slate-500"
                            } text-white px-4 py-5 rounded-lg shadow-md w-full text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-2`}
                          >
                            <h4 className="text-sm">Social Awareness</h4>
                            {expandedCollaborationSELConstruct === "social-awareness" ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Insight: Can students understand and empathize with others' perspectives?</p>
                        </TooltipContent>
                      </Tooltip>

                      <AnimatePresence>
                        {expandedCollaborationSELConstruct === "social-awareness" && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-full space-y-4"
                          >
                            {collaborationSELIndicators["social-awareness"].map((indicator, idx) => (
                              <Tooltip key={indicator.name}>
                                <TooltipTrigger asChild>
                                  <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-slate-700 text-white px-4 py-3 rounded-lg shadow text-center w-full text-sm cursor-help"
                                  >
                                    {indicator.name}
                                  </motion.div>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-md">
                                  <p>{indicator.tooltip}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="flex flex-col items-center space-y-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => handleCollaborationSELConstructClick("social-interaction")}
                            className={`${
                              expandedCollaborationSELConstruct === null || expandedCollaborationSELConstruct === "social-interaction"
                                ? "bg-slate-700 hover:bg-slate-600"
                                : "bg-slate-400 hover:bg-slate-500"
                            } text-white px-4 py-5 rounded-lg shadow-md w-full text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-2`}
                          >
                            <h4 className="text-sm">Social Interaction</h4>
                            {expandedCollaborationSELConstruct === "social-interaction" ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Insight: How are students interacting positively with peers?</p>
                        </TooltipContent>
                      </Tooltip>

                      <AnimatePresence>
                        {expandedCollaborationSELConstruct === "social-interaction" && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-full space-y-4"
                          >
                            {collaborationSELIndicators["social-interaction"].map((indicator, idx) => (
                              <Tooltip key={indicator.name}>
                                <TooltipTrigger asChild>
                                  <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-slate-700 text-white px-4 py-3 rounded-lg shadow text-center w-full text-sm cursor-help"
                                  >
                                    {indicator.name}
                                  </motion.div>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-md">
                                  <p>{indicator.tooltip}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="flex flex-col items-center space-y-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => handleCollaborationSELConstructClick("relationship-skills")}
                            className={`${
                              expandedCollaborationSELConstruct === null || expandedCollaborationSELConstruct === "relationship-skills"
                                ? "bg-slate-700 hover:bg-slate-600"
                                : "bg-slate-400 hover:bg-slate-500"
                            } text-white px-4 py-5 rounded-lg shadow-md w-full text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-2`}
                          >
                            <h4 className="text-sm">Relationship Skills</h4>
                            {expandedCollaborationSELConstruct === "relationship-skills" ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Insight: Can students establish and maintain healthy relationships?</p>
                        </TooltipContent>
                      </Tooltip>

                      <AnimatePresence>
                        {expandedCollaborationSELConstruct === "relationship-skills" && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-full space-y-4"
                          >
                            {collaborationSELIndicators["relationship-skills"].map((indicator, idx) => (
                              <Tooltip key={indicator.name}>
                                <TooltipTrigger asChild>
                                  <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-slate-700 text-white px-4 py-3 rounded-lg shadow text-center w-full text-sm cursor-help"
                                  >
                                    {indicator.name}
                                  </motion.div>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-md">
                                  <p>{indicator.tooltip}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* SEL Skills Branch */}
            <AnimatePresence>
              {expandedTopLevel === "sel-skills" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full"
                >
                  <div className="grid grid-cols-4 gap-6 w-full max-w-5xl mx-auto mb-8">
                    <div className="flex flex-col items-center space-y-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => handleSELSkillsConstructClick("sel-self-awareness")}
                            className={`${
                              expandedSELSkillsConstruct === null || expandedSELSkillsConstruct === "sel-self-awareness"
                                ? "bg-slate-700 hover:bg-slate-600"
                                : "bg-slate-400 hover:bg-slate-500"
                            } text-white px-4 py-5 rounded-lg shadow-md w-full text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-2`}
                          >
                            <h4 className="text-sm">Self-Awareness</h4>
                            {expandedSELSkillsConstruct === "sel-self-awareness" ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Insight: Can students recognize and understand their emotions, strengths, and areas for growth?</p>
                        </TooltipContent>
                      </Tooltip>

                      <AnimatePresence>
                        {expandedSELSkillsConstruct === "sel-self-awareness" && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-full space-y-4"
                          >
                            {selSkillsIndicators["sel-self-awareness"].map((indicator, idx) => (
                              <Tooltip key={indicator.name}>
                                <TooltipTrigger asChild>
                                  <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-slate-700 text-white px-4 py-3 rounded-lg shadow text-center w-full text-sm cursor-help"
                                  >
                                    {indicator.name}
                                  </motion.div>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-md">
                                  <p>{indicator.tooltip}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="flex flex-col items-center space-y-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => handleSELSkillsConstructClick("sel-self-management")}
                            className={`${
                              expandedSELSkillsConstruct === null || expandedSELSkillsConstruct === "sel-self-management"
                                ? "bg-slate-700 hover:bg-slate-600"
                                : "bg-slate-400 hover:bg-slate-500"
                            } text-white px-4 py-5 rounded-lg shadow-md w-full text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-2`}
                          >
                            <h4 className="text-sm">Self-Management</h4>
                            {expandedSELSkillsConstruct === "sel-self-management" ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Insight: Can students effectively regulate emotions, set goals, and demonstrate self-discipline?</p>
                        </TooltipContent>
                      </Tooltip>

                      <AnimatePresence>
                        {expandedSELSkillsConstruct === "sel-self-management" && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-full space-y-4"
                          >
                            {selSkillsIndicators["sel-self-management"].map((indicator, idx) => (
                              <Tooltip key={indicator.name}>
                                <TooltipTrigger asChild>
                                  <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-slate-700 text-white px-4 py-3 rounded-lg shadow text-center w-full text-sm cursor-help"
                                  >
                                    {indicator.name}
                                  </motion.div>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-md">
                                  <p>{indicator.tooltip}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="flex flex-col items-center space-y-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => handleSELSkillsConstructClick("sel-social-awareness")}
                            className={`${
                              expandedSELSkillsConstruct === null || expandedSELSkillsConstruct === "sel-social-awareness"
                                ? "bg-slate-700 hover:bg-slate-600"
                                : "bg-slate-400 hover:bg-slate-500"
                            } text-white px-4 py-5 rounded-lg shadow-md w-full text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-2`}
                          >
                            <h4 className="text-sm">Social Awareness</h4>
                            {expandedSELSkillsConstruct === "sel-social-awareness" ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Insight: Can students show empathy and understand social and ethical norms?</p>
                        </TooltipContent>
                      </Tooltip>

                      <AnimatePresence>
                        {expandedSELSkillsConstruct === "sel-social-awareness" && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-full space-y-4"
                          >
                            {selSkillsIndicators["sel-social-awareness"].map((indicator, idx) => (
                              <Tooltip key={indicator.name}>
                                <TooltipTrigger asChild>
                                  <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-slate-700 text-white px-4 py-3 rounded-lg shadow text-center w-full text-sm cursor-help"
                                  >
                                    {indicator.name}
                                  </motion.div>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-md">
                                  <p>{indicator.tooltip}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="flex flex-col items-center space-y-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => handleSELSkillsConstructClick("sel-relationship-skills")}
                            className={`${
                              expandedSELSkillsConstruct === null || expandedSELSkillsConstruct === "sel-relationship-skills"
                                ? "bg-slate-700 hover:bg-slate-600"
                                : "bg-slate-400 hover:bg-slate-500"
                            } text-white px-4 py-5 rounded-lg shadow-md w-full text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-2`}
                          >
                            <h4 className="text-sm">Relationship Skills</h4>
                            {expandedSELSkillsConstruct === "sel-relationship-skills" ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Insight: Can students make ethical decisions and build positive relationships?</p>
                        </TooltipContent>
                      </Tooltip>

                      <AnimatePresence>
                        {expandedSELSkillsConstruct === "sel-relationship-skills" && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-full space-y-4"
                          >
                            {selSkillsIndicators["sel-relationship-skills"].map((indicator, idx) => (
                              <Tooltip key={indicator.name}>
                                <TooltipTrigger asChild>
                                  <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-slate-700 text-white px-4 py-3 rounded-lg shadow text-center w-full text-sm cursor-help"
                                  >
                                    {indicator.name}
                                  </motion.div>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-md">
                                  <p>{indicator.tooltip}</p>
                                </TooltipContent>
                              </Tooltip>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
