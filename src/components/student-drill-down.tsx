import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Button } from "./ui/button";
import { useState, useMemo } from "react";
import { studentData, StudentData } from "../data/student-data";
import { getLogfileByStudent, LogfileData } from "../data/logfile-data";
import { chatData } from "../data/chat-data";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { User, MessageSquare, BookOpen, Activity } from "lucide-react";

interface StudentDrillDownProps {
  studentId?: string;
  trigger?: React.ReactNode;
}

export function StudentDrillDown({ studentId: initialId, trigger }: StudentDrillDownProps) {
  const [selectedId, setSelectedId] = useState(initialId || studentData[0]?.student_id || '');
  const [open, setOpen] = useState(false);

  const student = useMemo(() => studentData.find(s => s.student_id === selectedId), [selectedId]);
  const logfiles = useMemo(() => getLogfileByStudent(selectedId), [selectedId]);
  const chats = useMemo(() => chatData.filter(m => m.student_id === selectedId), [selectedId]);

  const radarData = useMemo(() => {
    if (!student) return [];
    return [
      { construct: 'Self-Aware', teacher: student.pre_t_selfaware, student: student.pre_s_selfaware },
      { construct: 'Self-Manage', teacher: student.pre_t_selfmanage, student: student.pre_s_selfmanage },
      { construct: 'Social', teacher: student.pre_t_social, student: student.pre_s_social },
      { construct: 'Relationship', teacher: student.pre_t_relationship, student: student.pre_s_relationship },
      { construct: 'Responsible', teacher: student.pre_t_responsible, student: student.pre_s_responsible },
      { construct: 'Engagement', teacher: student.pre_t_engagement, student: student.pre_s_engagement },
      { construct: 'Motivation', teacher: student.pre_t_motivation, student: student.pre_s_motivation },
    ];
  }, [student]);

  const effortData = useMemo(() => {
    if (logfiles.length === 0) return [];
    // Aggregate by unit
    const unitMap = new Map<string, { chats: number; words: number; content: number; count: number }>();
    for (const lf of logfiles) {
      const unit = lf.lesson_id.substring(0, 3);
      if (!unitMap.has(unit)) unitMap.set(unit, { chats: 0, words: 0, content: 0, count: 0 });
      const u = unitMap.get(unit)!;
      u.chats += lf.n_chat;
      u.words += lf.n_words;
      u.content += lf.n_content_mention;
      u.count++;
    }
    return Array.from(unitMap.entries()).map(([unit, data]) => ({
      unit,
      chats: Math.round(data.chats / data.count),
      words: Math.round(data.words / data.count),
      contentMentions: Math.round(data.content / data.count),
    }));
  }, [logfiles]);

  if (!student) return null;

  const content = (
    <div className="space-y-6">
      {/* Student Selector */}
      <div className="flex items-center gap-4">
        <Select value={selectedId} onValueChange={setSelectedId}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {studentData.map(s => (
              <SelectItem key={s.student_id} value={s.student_id}>
                {s.student_id} ({s.gender}, {s.teacher_id})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Badge variant="outline">{student.gender}</Badge>
        <Badge variant="outline">{student.teacher_id}</Badge>
        <Badge variant="outline">Behavior: {student.behavior}</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* SEL Radar */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="h-4 w-4" /> SEL Profile (Teacher vs Student)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="construct" tick={{ fontSize: 11 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 12]} tick={{ fontSize: 10 }} />
                  <Radar name="Teacher" dataKey="teacher" stroke="#FF5F05" fill="#FF5F05" fillOpacity={0.3} />
                  <Radar name="Student" dataKey="student" stroke="#13294B" fill="#13294B" fillOpacity={0.3} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* ACES Summary */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <BookOpen className="h-4 w-4" /> ACES Scores
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="font-medium">Measure</div>
                <div className="font-medium text-center">Teacher</div>
                <div className="font-medium text-center">Student</div>
              </div>
              {[
                { label: 'Skills', t: student.pre_t_skills, s: student.pre_s_skills },
                { label: 'Enable', t: student.pre_t_enable, s: student.pre_s_enable },
                { label: 'Total ACES', t: student.pre_t_totalaces, s: student.pre_s_totalaces },
              ].map(row => (
                <div key={row.label} className="grid grid-cols-3 gap-2 text-sm">
                  <div>{row.label}</div>
                  <div className="text-center font-mono">{row.t}</div>
                  <div className="text-center font-mono">{row.s}</div>
                </div>
              ))}
              <div className="pt-2 border-t">
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div>Agreement</div>
                  <div className="col-span-2 text-center">
                    <Badge variant={Math.abs(student.pre_t_totalaces - student.pre_s_totalaces) < 30 ? 'default' : 'destructive'}>
                      {Math.abs(student.pre_t_totalaces - student.pre_s_totalaces) < 30 ? 'Similar' : 'Discrepant'} ({Math.abs(student.pre_t_totalaces - student.pre_s_totalaces)} point gap)
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lesson Effort by Unit */}
      {effortData.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="h-4 w-4" /> Lesson Effort by Unit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={effortData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="unit" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: '12px', backgroundColor: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '6px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="chats" fill="#3b82f6" name="Avg Chats" />
                  <Bar dataKey="words" fill="#8b5cf6" name="Avg Words" />
                  <Bar dataKey="contentMentions" fill="#22c55e" name="Content Mentions" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Chat Messages */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <MessageSquare className="h-4 w-4" /> Chat Messages ({chats.length} messages)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[250px]">
            {chats.length === 0 ? (
              <p className="text-sm text-muted-foreground">No chat data available for this student</p>
            ) : (
              <div className="space-y-2">
                {chats.slice(0, 50).map((msg, i) => (
                  <div key={i} className="text-sm border-l-2 border-blue-300 pl-3 py-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{msg.lesson_id}</span>
                      <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                      {msg.tier1_code && <Badge variant="outline" className="text-[10px] py-0">{msg.tier1_code}</Badge>}
                      {msg.tier2_code && <Badge variant="outline" className="text-[10px] py-0">{msg.tier2_code}</Badge>}
                    </div>
                    <p className="mt-0.5">{msg.chat_text}</p>
                  </div>
                ))}
                {chats.length > 50 && (
                  <p className="text-xs text-muted-foreground text-center">Showing first 50 of {chats.length} messages</p>
                )}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );

  if (trigger) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5" /> Student Profile: {selectedId}
            </DialogTitle>
            <DialogDescription>
              Drill-down view with SEL ratings, logfile metrics, and chat history
            </DialogDescription>
          </DialogHeader>
          {content}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" /> Student Drill-Down
        </CardTitle>
      </CardHeader>
      <CardContent>{content}</CardContent>
    </Card>
  );
}
