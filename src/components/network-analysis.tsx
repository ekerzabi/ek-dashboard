import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Download } from "lucide-react";
import ForceGraph2D from "react-force-graph-2d";
import { chatData } from "../data/chat-data";
import { getTeacherIds } from "../data/student-data";

// Common English stop words to exclude
const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'he',
  'in', 'is', 'it', 'its', 'of', 'on', 'that', 'the', 'to', 'was', 'will',
  'with', 'the', 'this', 'but', 'they', 'have', 'had', 'what', 'when', 'where',
  'who', 'which', 'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more',
  'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same',
  'so', 'than', 'too', 'very', 's', 't', 'can', 'will', 'just', 'don', 'should',
  'now', 'i', 'me', 'my', 'we', 'our', 'you', 'your', 'im', 'ok', 'yeah', 'yes',
  'no', 'let', 'lets', 'if', 'do', 'did', 'does', 'about', 'up', 'out', 'them',
  'then', 'these', 'those', 'am', 'been', 'being', 'here', 'there', 'get', 'got'
]);

interface NetworkNode {
  id: string;
  label: string;
  type: 'student' | 'word';
  size: number;
  group?: string;
  color?: string;
}

interface NetworkLink {
  source: string;
  target: string;
  type: 'response' | 'semantic';
  value: number;
}

interface NetworkData {
  nodes: NetworkNode[];
  links: NetworkLink[];
}

export function NetworkAnalysis() {
  const [selectedTeacher, setSelectedTeacher] = useState<string>("all");
  const [selectedLesson, setSelectedLesson] = useState<string>("all");
  const [hiddenWords, setHiddenWords] = useState<Set<string>>(new Set());
  const graphRef = useRef<any>();

  const teacherIds = getTeacherIds();
  
  // Get unique lesson IDs
  const lessonIds = useMemo(() => {
    const lessons = Array.from(new Set(chatData.map(msg => msg.lesson_id))).sort();
    return lessons;
  }, []);

  // Process network data
  const networkData = useMemo((): NetworkData => {
    // Filter messages by teacher and lesson
    let filteredMessages = chatData;
    
    if (selectedTeacher !== "all") {
      filteredMessages = filteredMessages.filter(msg => msg.teacher_id === selectedTeacher);
    }
    
    if (selectedLesson !== "all") {
      filteredMessages = filteredMessages.filter(msg => msg.lesson_id === selectedLesson);
    }

    // Extract words and count frequencies (excluding stop words)
    const wordFrequency: { [key: string]: number } = {};
    const studentWordUsage: { [studentId: string]: Set<string> } = {};
    
    filteredMessages.forEach(msg => {
      const words = msg.chat_text.toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .split(/\s+/)
        .filter(word => word.length > 2 && !STOP_WORDS.has(word));
      
      if (!studentWordUsage[msg.student_id]) {
        studentWordUsage[msg.student_id] = new Set();
      }
      
      words.forEach(word => {
        wordFrequency[word] = (wordFrequency[word] || 0) + 1;
        studentWordUsage[msg.student_id].add(word);
      });
    });

    // Get top 10 words
    const topWords = Object.entries(wordFrequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word);

    // Build nodes
    const nodes: NetworkNode[] = [];
    const studentNodes = new Set<string>();
    const groupColors: { [groupId: string]: string } = {};
    
    // Color palette for groups
    const colors = [
      '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#22c55e', 
      '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6',
      '#a855f7', '#d946ef', '#ec4899', '#f43f5e'
    ];
    
    let colorIndex = 0;
    
    // Count student message frequency for node sizing
    const studentMessageCount: { [studentId: string]: number } = {};
    filteredMessages.forEach(msg => {
      studentMessageCount[msg.student_id] = (studentMessageCount[msg.student_id] || 0) + 1;
      studentNodes.add(msg.student_id);
      
      // Assign group colors
      if (!groupColors[msg.group_id]) {
        groupColors[msg.group_id] = colors[colorIndex % colors.length];
        colorIndex++;
      }
    });

    // Add student nodes
    studentNodes.forEach(studentId => {
      const studentMsg = filteredMessages.find(msg => msg.student_id === studentId);
      const groupId = studentMsg?.group_id || '';
      
      nodes.push({
        id: studentId,
        label: studentId,
        type: 'student',
        size: Math.max(2, Math.min(5, (studentMessageCount[studentId] || 1) * 0.5)),
        group: groupId,
        color: groupColors[groupId] || '#64748b'
      });
    });

    // Add word nodes
    topWords.forEach(word => {
      nodes.push({
        id: `word_${word}`,
        label: word,
        type: 'word',
        size: Math.max(3, Math.min(8, wordFrequency[word] * 0.3)),
        color: '#fbbf24'
      });
    });

    // Build links
    const links: NetworkLink[] = [];
    const linkSet = new Set<string>();

    // Group messages by group and lesson for response chains
    const groupMessages: { [key: string]: typeof filteredMessages } = {};
    filteredMessages.forEach(msg => {
      const key = `${msg.group_id}_${msg.lesson_id}`;
      if (!groupMessages[key]) {
        groupMessages[key] = [];
      }
      groupMessages[key].push(msg);
    });

    // Create response links (student -> student in same conversation)
    Object.values(groupMessages).forEach(messages => {
      const sorted = messages.sort((a, b) => 
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      
      for (let i = 1; i < sorted.length; i++) {
        const prevStudent = sorted[i - 1].student_id;
        const currStudent = sorted[i].student_id;
        
        if (prevStudent !== currStudent) {
          const linkKey = `${prevStudent}->${currStudent}`;
          if (!linkSet.has(linkKey)) {
            links.push({
              source: prevStudent,
              target: currStudent,
              type: 'response',
              value: 1
            });
            linkSet.add(linkKey);
          }
        }
      }
    });

    // Create semantic links (student -> word)
    topWords.forEach(word => {
      Object.entries(studentWordUsage).forEach(([studentId, words]) => {
        if (words.has(word) && studentNodes.has(studentId)) {
          links.push({
            source: studentId,
            target: `word_${word}`,
            type: 'semantic',
            value: 1
          });
        }
      });
    });

    return { nodes, links };
  }, [selectedTeacher, selectedLesson]);

  // Filter network data based on hidden words
  const filteredNetworkData = useMemo(() => {
    const filteredNodes = networkData.nodes.filter(node => {
      if (node.type === 'word') {
        return !hiddenWords.has(node.label);
      }
      return true;
    });

    const filteredLinks = networkData.links.filter(link => {
      // Remove semantic links that connect to hidden words
      if (link.type === 'semantic') {
        const targetNode = networkData.nodes.find(n => n.id === link.target);
        if (targetNode?.type === 'word' && hiddenWords.has(targetNode.label)) {
          return false;
        }
      }
      return true;
    });

    return { nodes: filteredNodes, links: filteredLinks };
  }, [networkData, hiddenWords]);

  useEffect(() => {
    if (graphRef.current) {
      graphRef.current.zoomToFit(400, 80);
    }
  }, [filteredNetworkData]);

  // Statistics with density and connectedness
  const stats = useMemo(() => {
    const studentNodesList = filteredNetworkData.nodes.filter(n => n.type === 'student');
    const studentNodes = studentNodesList.length;
    const wordNodes = filteredNetworkData.nodes.filter(n => n.type === 'word').length;
    const responseLinks = filteredNetworkData.links.filter(l => l.type === 'response').length;
    const semanticLinks = filteredNetworkData.links.filter(l => l.type === 'semantic').length;
    const groups = new Set(studentNodesList.map(n => n.group)).size;

    // Graph density: 2E / (N*(N-1)) for undirected student-student links
    const totalNodes = filteredNetworkData.nodes.length;
    const totalEdges = filteredNetworkData.links.length;
    const density = totalNodes > 1 ? (2 * totalEdges) / (totalNodes * (totalNodes - 1)) : 0;

    // Connectedness via BFS: fraction of node pairs that can reach each other
    const adjMap = new Map<string, Set<string>>();
    for (const node of filteredNetworkData.nodes) {
      adjMap.set(node.id, new Set());
    }
    for (const link of filteredNetworkData.links) {
      const src = typeof link.source === 'object' ? (link.source as any).id : link.source;
      const tgt = typeof link.target === 'object' ? (link.target as any).id : link.target;
      adjMap.get(src)?.add(tgt);
      adjMap.get(tgt)?.add(src);
    }
    // Find largest connected component
    const visited = new Set<string>();
    let largestComponent = 0;
    for (const node of filteredNetworkData.nodes) {
      if (visited.has(node.id)) continue;
      let componentSize = 0;
      const queue = [node.id];
      while (queue.length > 0) {
        const current = queue.pop()!;
        if (visited.has(current)) continue;
        visited.add(current);
        componentSize++;
        for (const neighbor of adjMap.get(current) || []) {
          if (!visited.has(neighbor)) queue.push(neighbor);
        }
      }
      largestComponent = Math.max(largestComponent, componentSize);
    }
    const connectedness = totalNodes > 0 ? largestComponent / totalNodes : 0;

    // Average degree (student nodes only)
    let totalDegree = 0;
    for (const node of studentNodesList) {
      totalDegree += adjMap.get(node.id)?.size || 0;
    }
    const avgDegree = studentNodes > 0 ? totalDegree / studentNodes : 0;

    return {
      students: studentNodes,
      words: wordNodes,
      responses: responseLinks,
      semantic: semanticLinks,
      groups: groups,
      density: Math.round(density * 1000) / 1000,
      connectedness: Math.round(connectedness * 1000) / 1000,
      avgDegree: Math.round(avgDegree * 100) / 100,
      largestComponent,
    };
  }, [filteredNetworkData]);

  // Saved network stats snapshots
  interface NetworkStatsRow {
    students: number;
    groups: number;
    semanticNodes: number;
    responseLinks: number;
    semanticLinks: number;
    density: number;
    connectedness: number;
    avgDegree: number;
    savedAt: string;
  }

  const [savedNetworkStats, setSavedNetworkStats] = useState<NetworkStatsRow[]>([]);

  const saveNetworkStats = () => {
    const row: NetworkStatsRow = {
      students: stats.students,
      groups: stats.groups,
      semanticNodes: stats.words,
      responseLinks: stats.responses,
      semanticLinks: stats.semantic,
      density: stats.density,
      connectedness: stats.connectedness,
      avgDegree: stats.avgDegree,
      savedAt: new Date().toLocaleString(),
    };
    setSavedNetworkStats(prev => [row, ...prev]);
  };

  const downloadNetworkStatsCSV = () => {
    if (savedNetworkStats.length === 0) return;
    const headers = ['students','groups','semantic_nodes','response_links','semantic_links','density','connectedness','avg_degree','saved_at'];
    const rows = savedNetworkStats.map(r => [
      r.students.toString(),
      r.groups.toString(),
      r.semanticNodes.toString(),
      r.responseLinks.toString(),
      r.semanticLinks.toString(),
      r.density.toString(),
      r.connectedness.toString(),
      r.avgDegree.toString(),
      r.savedAt,
    ].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `network-stats-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearNetworkStats = () => setSavedNetworkStats([]);

  // Toggle word visibility
  const toggleWord = (word: string) => {
    setHiddenWords(prev => {
      const newSet = new Set(prev);
      if (newSet.has(word)) {
        newSet.delete(word);
      } else {
        newSet.add(word);
      }
      return newSet;
    });
  };

  // Graph paint functions
  const handleNodePaint = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const label = node.label;
    const fontSize = node.type === 'word' ? 10 / globalScale : 8 / globalScale;
    ctx.font = `${fontSize}px Sans-Serif`;
    
    // Draw node circle
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.size, 0, 2 * Math.PI);
    ctx.fillStyle = node.color;
    ctx.fill();
    
    // Add border for word nodes
    if (node.type === 'word') {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5 / globalScale;
      ctx.stroke();
    }
    
    // Draw label
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = node.type === 'word' ? '#000' : '#fff';
    ctx.fillText(label, node.x, node.y + node.size + fontSize + 1);
  }, []);

  const handleLinkPaint = useCallback((link: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const start = link.source;
    const end = link.target;
    
    if (typeof start !== 'object' || typeof end !== 'object') return;
    
    // Style based on link type
    if (link.type === 'semantic') {
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.7)'; // Darker gray for semantic
      ctx.lineWidth = 1.5 / globalScale;
      ctx.setLineDash([4, 4]); // Dotted
    } else {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)'; // Gray for responses
      ctx.lineWidth = 1.5 / globalScale;
      ctx.setLineDash([]);
    }
    
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 flex-1">
              <CardTitle>Socio-Semantic Network Analysis</CardTitle>
              <CardDescription>
                Student interaction networks connected through shared semantic concepts. 
                Colored nodes = students (grouped by classroom), yellow nodes = top 10 words.
                Solid lines = response chains, dashed lines = semantic connections.
              </CardDescription>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex gap-2">
                <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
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
                <Select value={selectedLesson} onValueChange={setSelectedLesson}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select lesson" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Lessons</SelectItem>
                    {lessonIds.map(id => (
                      <SelectItem key={id} value={id}>{id}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Button size="sm" variant="outline" onClick={saveNetworkStats}>
                  Save stats
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Statistics */}
          <div className="flex flex-wrap gap-3 mb-4">
            <Badge variant="secondary">
              {stats.students} Students
            </Badge>
            <Badge variant="secondary">
              {stats.groups} Groups
            </Badge>
            <Badge variant="outline" className="bg-yellow-100 border-yellow-400">
              {stats.words} Semantic Nodes
            </Badge>
            <Badge variant="outline">
              {stats.responses} Response Links
            </Badge>
            <Badge variant="outline">
              {stats.semantic} Semantic Links
            </Badge>
            <Badge variant="outline" className="bg-blue-50 border-blue-300 text-blue-700">
              Density: {stats.density}
            </Badge>
            <Badge variant="outline" className="bg-green-50 border-green-300 text-green-700">
              Connectedness: {stats.connectedness}
            </Badge>
            <Badge variant="outline" className="bg-purple-50 border-purple-300 text-purple-700">
              Avg Degree: {stats.avgDegree}
            </Badge>
          </div>

          {/* Top Words List */}
          <div className="mb-4 p-4 bg-muted rounded-lg">
            <p className="mb-2">Top 10 Words (click to toggle visibility):</p>
            <div className="flex flex-wrap gap-2">
              {networkData.nodes
                .filter(n => n.type === 'word')
                .map(node => {
                  const isHidden = hiddenWords.has(node.label);
                  return (
                    <Badge 
                      key={node.id} 
                      className={`cursor-pointer transition-all ${
                        isHidden 
                          ? 'bg-gray-300 text-gray-600 hover:bg-gray-400 line-through' 
                          : 'bg-yellow-400 text-black hover:bg-yellow-500'
                      }`}
                      onClick={() => toggleWord(node.label)}
                    >
                      {node.label}
                    </Badge>
                  );
                })}
            </div>
          </div>

          {/* Network Graph */}
          <div className="w-full h-[700px] border rounded-lg bg-slate-50 overflow-hidden">
            <ForceGraph2D
              ref={graphRef}
              graphData={filteredNetworkData}
              nodeId="id"
              nodeLabel="label"
              nodeVal="size"
              nodeCanvasObject={handleNodePaint}
              linkCanvasObject={handleLinkPaint}
              linkDirectionalArrowLength={0}
              linkWidth={0.5}
              d3AlphaDecay={0.015}
              d3VelocityDecay={0.2}
              cooldownTicks={200}
              d3Force={{
                charge: -120,
                link: 100,
                collide: 30
              }}
              onEngineStop={() => {
                if (graphRef.current) {
                  graphRef.current.zoomToFit(400, 80);
                }
              }}
              maxZoom={8}
              minZoom={0.3}
              enableNodeDrag={true}
              enableZoomInteraction={true}
              enablePanInteraction={true}
            />
          </div>

          {/* Legend */}
          <div className="mt-4 flex gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-slate-500"></div>
              <span>Students (colored by group)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-yellow-400 border-2 border-yellow-600"></div>
              <span>Semantic Nodes (words)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-0.5 bg-slate-400"></div>
              <span>Response Chain</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-0.5 bg-yellow-400" style={{ borderTop: '2px dashed' }}></div>
              <span>Semantic Connection</span>
            </div>
          </div>
        </CardContent>
      </Card>

        {/* Saved network statistics table */}
        <Card>
          <CardHeader>
            <CardTitle>Saved Network Stats</CardTitle>
            <CardDescription>Saved snapshots of network metrics.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Saved snapshots of the network metrics captured from the Insights panel.</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={downloadNetworkStatsCSV} disabled={savedNetworkStats.length === 0}>
                  <Download className="mr-2 h-4 w-4" /> Export stats
                </Button>
                <Button variant="outline" size="sm" onClick={clearNetworkStats} disabled={savedNetworkStats.length === 0}>
                  Clear stats
                </Button>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto rounded-lg border">
              <table className="min-w-full text-sm">
                <thead className="bg-muted text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2">Students</th>
                    <th className="px-3 py-2">Groups</th>
                    <th className="px-3 py-2">Semantic Nodes</th>
                    <th className="px-3 py-2">Response Links</th>
                    <th className="px-3 py-2">Semantic Links</th>
                    <th className="px-3 py-2">Density</th>
                    <th className="px-3 py-2">Connectedness</th>
                    <th className="px-3 py-2">Avg Degree</th>
                    <th className="px-3 py-2">Saved</th>
                  </tr>
                </thead>
                <tbody>
                  {savedNetworkStats.length === 0 ? (
                    <tr>
                      <td className="px-3 py-4 text-xs text-muted-foreground" colSpan={9}>
                        No saved network stats yet. Click "Save stats" in Network Insights to capture the current metrics.
                      </td>
                    </tr>
                  ) : (
                    savedNetworkStats.map((row, idx) => (
                      <tr key={`${row.savedAt}-${idx}`} className={idx % 2 === 0 ? 'bg-background' : 'bg-muted'}>
                        <td className="px-3 py-2">{row.students}</td>
                        <td className="px-3 py-2">{row.groups}</td>
                        <td className="px-3 py-2">{row.semanticNodes}</td>
                        <td className="px-3 py-2">{row.responseLinks}</td>
                        <td className="px-3 py-2">{row.semanticLinks}</td>
                        <td className="px-3 py-2">{row.density}</td>
                        <td className="px-3 py-2">{row.connectedness}</td>
                        <td className="px-3 py-2">{row.avgDegree}</td>
                        <td className="px-3 py-2">{row.savedAt}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

      {/* Additional insights */}
      <Card>
        <CardHeader>
            <div className="flex items-start justify-between w-full">
              <div>
                <CardTitle>Network Insights</CardTitle>
                <CardDescription>
                  Understanding the socio-semantic network structure
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={downloadNetworkStatsCSV} disabled={savedNetworkStats.length === 0}>
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <p className="mb-2">
                <strong>Network Metrics:</strong>
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Density ({stats.density}):</strong> Ratio of existing edges to possible edges.
                Values closer to 1.0 indicate a more interconnected network.
                <strong> Connectedness ({stats.connectedness}):</strong> Fraction of nodes in the largest
                connected component ({stats.largestComponent} of {stats.students + stats.words} nodes).
                A value of 1.0 means all nodes can reach each other.
                <strong> Avg Degree ({stats.avgDegree}):</strong> Average number of connections per student node.
              </p>
            </div>

            <div>
              <p className="mb-2">
                <strong>Network Structure:</strong>
              </p>
              <p className="text-sm text-muted-foreground">
                The network shows {stats.groups} distinct student groups (represented by different colors)
                connected through {stats.words} shared semantic concepts (yellow nodes), creating bridges
                between classroom communities.
              </p>
            </div>

            <div>
              <p className="mb-2">
                <strong>Interaction Patterns:</strong>
              </p>
              <p className="text-sm text-muted-foreground">
                Solid lines represent direct response chains within groups ({stats.responses} connections),
                while dashed lines show semantic connections ({stats.semantic} connections) where students
                use common vocabulary across different groups.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
