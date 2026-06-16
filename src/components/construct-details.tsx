import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { useState, useMemo } from "react";
import { studentData } from "../data/student-data";
import { logfileData, getLogfileByStudent } from "../data/logfile-data";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";

export function ConstructDetails() {
  const [selectedStudent, setSelectedStudent] = useState<string>(studentData[0]?.student_id || "");
  
  const student = useMemo(() => {
    return studentData.find(s => s.student_id === selectedStudent);
  }, [selectedStudent]);

  const studentLogfiles = useMemo(() => {
    return getLogfileByStudent(selectedStudent);
  }, [selectedStudent]);

  // Prepare SEL radar chart data
  const selRadarData = useMemo(() => {
    if (!student) return [];
    
    return [
      {
        construct: "Self-Aware",
        teacher: student.pre_t_selfaware,
        student: student.pre_s_selfaware,
        fullMark: 12,
      },
      {
        construct: "Self-Manage",
        teacher: student.pre_t_selfmanage,
        student: student.pre_s_selfmanage,
        fullMark: 12,
      },
      {
        construct: "Social",
        teacher: student.pre_t_social,
        student: student.pre_s_social,
        fullMark: 12,
      },
      {
        construct: "Relationship",
        teacher: student.pre_t_relationship,
        student: student.pre_s_relationship,
        fullMark: 12,
      },
      {
        construct: "Responsible",
        teacher: student.pre_t_responsible,
        student: student.pre_s_responsible,
        fullMark: 12,
      },
      {
        construct: "Academic",
        teacher: student.pre_t_academic,
        student: student.pre_s_academic,
        fullMark: 12,
      },
    ];
  }, [student]);

  // Prepare ACES breakdown data
  const acesData = useMemo(() => {
    if (!student) return [];
    
    return [
      {
        measure: "Skills",
        teacher: student.pre_t_skills,
        student: student.pre_s_skills,
        range: "33-165",
      },
      {
        measure: "Enable",
        teacher: student.pre_t_enable,
        student: student.pre_s_enable,
        range: "44-220",
      },
      {
        measure: "Total ACES",
        teacher: student.pre_t_totalaces,
        student: student.pre_s_totalaces,
        range: "77-365",
      },
    ];
  }, [student]);

  // Prepare language quality over lessons
  const languageQualityData = useMemo(() => {
    return studentLogfiles.map(d => ({
      lesson: d.lesson_id,
      grammar: d.n_grammar,
      spelling: d.n_spelling,
      readability: d.flesch_lesson,
    }));
  }, [studentLogfiles]);

  // Prepare reasoning over lessons
  const reasoningData = useMemo(() => {
    return studentLogfiles.map(d => ({
      lesson: d.lesson_id,
      questions: d.n_question,
      connections: d.n_connect,
      epistemic: d.n_epistemic,
    }));
  }, [studentLogfiles]);

  // Prepare lesson effort over lessons
  const effortData = useMemo(() => {
    return studentLogfiles.map(d => ({
      lesson: d.lesson_id,
      chatTurns: d.n_chat,
      wordsPerChat: d.n_words,
      totalWords: d.n_words_lesson,
      contentMention: d.n_content_mention,
      questionEngage: d.n_question_engage,
    }));
  }, [studentLogfiles]);

  if (!student) {
    return <div>No student data available</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Student Details</CardTitle>
            <CardDescription>
              In-depth analysis of individual student performance
            </CardDescription>
          </div>
          <Select value={selectedStudent} onValueChange={setSelectedStudent}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select student" />
            </SelectTrigger>
            <SelectContent>
              {studentData.map(s => (
                <SelectItem key={s.student_id} value={s.student_id}>
                  {s.student_id} ({s.teacher_id})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <Tabs defaultValue="sel-measures" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="sel-measures">SEL Measures</TabsTrigger>
            <TabsTrigger value="language">Language Quality</TabsTrigger>
            <TabsTrigger value="reasoning">Reasoning</TabsTrigger>
            <TabsTrigger value="effort">Lesson Effort</TabsTrigger>
          </TabsList>

          <TabsContent value="sel-measures" className="space-y-6 mt-6">
            {/* Student Info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Student ID</p>
                <p className="text-lg">{student.student_id}</p>
              </div>
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Teacher</p>
                <p className="text-lg">{student.teacher_id}</p>
              </div>
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Behavior Count</p>
                <p className="text-lg">{student.behavior}</p>
              </div>
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Lessons Completed</p>
                <p className="text-lg">{studentLogfiles.length}</p>
              </div>
            </div>

            {/* SSIS-CIP Radar Chart */}
            <Card>
              <CardHeader>
                <CardTitle>SSIS-CIP Composite Scores</CardTitle>
                <CardDescription>
                  Teacher vs Student ratings across six SEL constructs (0-12 scale)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <RadarChart data={selRadarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="construct" />
                    <PolarRadiusAxis angle={90} domain={[0, 12]} />
                    <Radar
                      name="Teacher Rating"
                      dataKey="teacher"
                      stroke="hsl(var(--chart-1))"
                      fill="hsl(var(--chart-1))"
                      fillOpacity={0.6}
                    />
                    <Radar
                      name="Student Rating"
                      dataKey="student"
                      stroke="hsl(var(--chart-2))"
                      fill="hsl(var(--chart-2))"
                      fillOpacity={0.6}
                    />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* ACES Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>ACES Score Breakdown</CardTitle>
                <CardDescription>
                  Academic, Civic, and Engagement Skills composite scores
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={acesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="measure" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="teacher" fill="hsl(var(--chart-1))" name="Teacher Rating" />
                    <Bar dataKey="student" fill="hsl(var(--chart-2))" name="Student Rating" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="language" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Language Quality Over Time</CardTitle>
                <CardDescription>
                  Grammar errors, spelling errors, and readability scores across lessons
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={languageQualityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="lesson" 
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      interval="preserveStartEnd"
                    />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="grammar"
                      stroke="hsl(var(--chart-1))"
                      name="Grammar Errors"
                      strokeWidth={2}
                    />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="spelling"
                      stroke="hsl(var(--chart-2))"
                      name="Spelling Errors"
                      strokeWidth={2}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="readability"
                      stroke="hsl(var(--chart-4))"
                      name="Readability (Flesch)"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reasoning" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Reasoning Indicators Over Time</CardTitle>
                <CardDescription>
                  Question asking, logical connections, and epistemic instances across lessons
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={reasoningData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="lesson" 
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      interval="preserveStartEnd"
                    />
                    <YAxis domain={[0, 12]} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="questions"
                      stroke="hsl(var(--chart-1))"
                      name="Questions Asked"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="connections"
                      stroke="hsl(var(--chart-3))"
                      name="Logical Connections"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="epistemic"
                      stroke="hsl(var(--chart-5))"
                      name="Epistemic Instances"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="effort" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Lesson Effort Metrics Over Time</CardTitle>
                <CardDescription>
                  Chat activity, word counts, and engagement indicators across lessons
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={effortData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="lesson" 
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      interval="preserveStartEnd"
                    />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="chatTurns"
                      stroke="hsl(var(--chart-1))"
                      name="Chat Turns"
                      strokeWidth={2}
                    />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="wordsPerChat"
                      stroke="hsl(var(--chart-2))"
                      name="Words/Chat"
                      strokeWidth={2}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="totalWords"
                      stroke="hsl(var(--chart-3))"
                      name="Total Words"
                      strokeWidth={2}
                    />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="contentMention"
                      stroke="hsl(var(--chart-4))"
                      name="Content Mentions"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
