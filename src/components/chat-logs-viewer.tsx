import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { processedData } from "../utils/analytics-processor";
import { Clock, Users, MessageSquare } from "lucide-react";

const indicatorColors = {
  reasoning: "bg-blue-100 text-blue-800",
  social: "bg-green-100 text-green-800", 
  language: "bg-red-100 text-red-800",
  engagement: "bg-purple-100 text-purple-800",
  sel: "bg-orange-100 text-orange-800"
};

const indicatorLabels = {
  question_asking: "Question",
  logical_connection: "Logic", 
  epistemic_instance: "Opinion",
  acknowledgment: "Acknowledge",
  referential_language: "Reference",
  emoji: "Emoji",
  collaborative_language: "Collaborate",
  grammar_error: "Grammar",
  spelling_error: "Spelling",
  content_mention: "Content",
  positive_interaction: "Positive",
  respectful_disagreement: "Respectful",
  empathy: "Empathy",
  self_awareness: "Self-aware",
  mediation: "Mediation",
  gratitude: "Gratitude",
  apology: "Apology",
  understanding: "Understanding",
  compromise: "Compromise",
  enthusiasm: "Enthusiasm",
  confidence: "Confidence",
  optimism: "Optimism",
  satisfaction: "Satisfaction",
  disagreement: "Disagreement"
};

function formatTime(timestamp: string) {
  return new Date(timestamp).toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false 
  });
}

function getStudentName(studentId: string, groupMembers: any[]) {
  const member = groupMembers.find(m => m.studentId === studentId);
  return member ? member.name : studentId;
}

export function ChatLogsViewer() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Chat Logs & Analysis
        </CardTitle>
        <CardDescription>
          View actual student conversations with real-time indicator detection
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="group_1" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            {processedData.groups.map((group) => (
              <TabsTrigger key={group.groupId} value={group.groupId}>
                {group.groupId.replace('_', ' ').toUpperCase()}
              </TabsTrigger>
            ))}
          </TabsList>

          {processedData.groups.map((group) => (
            <TabsContent key={group.groupId} value={group.groupId} className="space-y-4">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>{group.members.length} members</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{formatTime(group.session.startTime)} - {formatTime(group.session.endTime)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MessageSquare className="h-4 w-4" />
                  <span>{group.messages.length} messages</span>
                </div>
              </div>

              <div className="mb-4">
                <div className="text-sm mb-2">Group Members:</div>
                <div className="flex gap-2">
                  {group.members.map((member) => (
                    <Badge key={member.studentId} variant="outline">
                      {member.name}
                    </Badge>
                  ))}
                </div>
              </div>

              <ScrollArea className="h-[500px] w-full border rounded-md p-4">
                <div className="space-y-4">
                  {group.messages.map((message) => (
                    <div key={message.messageId} className="border-l-2 border-l-muted pl-4">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="secondary" className="text-xs">
                          {getStudentName(message.studentId, group.members)}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatTime(message.timestamp)}
                        </span>
                      </div>
                      
                      <p className="text-sm mb-2 leading-relaxed">
                        {message.content}
                      </p>
                      
                      {Object.entries(message.indicators).some(([_, indicators]) => indicators.length > 0) && (
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(message.indicators).map(([category, indicators]) =>
                            indicators.map((indicator) => (
                              <Badge
                                key={`${category}-${indicator}`}
                                className={`text-xs ${indicatorColors[category as keyof typeof indicatorColors]}`}
                                variant="secondary"
                              >
                                {indicatorLabels[indicator as keyof typeof indicatorLabels] || indicator}
                              </Badge>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}