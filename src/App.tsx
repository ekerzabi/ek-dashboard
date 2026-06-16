import { DashboardHeader } from "./components/dashboard-header";
import { DashboardOverview } from "./components/dashboard-overview";
import { CorrelationExplorer } from "./components/correlation-explorer";
import { StatisticalInsights } from "./components/statistical-insights";
import { ConstructDetails } from "./components/construct-details";
import { ChatLogsViewer } from "./components/chat-logs-viewer";
import { StudentDrillDown } from "./components/student-drill-down";
import { LogicModel } from "./components/logic-model";
import { NetworkAnalysis } from "./components/network-analysis";
import { DataImport } from "./components/data-import";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";

export default function App() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <DashboardHeader />

        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="grid w-full max-w-4xl mx-auto grid-cols-6">
            <TabsTrigger value="logic-model">Logic Model</TabsTrigger>
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="explorer">Explorer</TabsTrigger>
            <TabsTrigger value="network">Network</TabsTrigger>
            <TabsTrigger value="student">Student</TabsTrigger>
            <TabsTrigger value="import">Data Import</TabsTrigger>
          </TabsList>

          <TabsContent value="logic-model" className="mt-6">
            <LogicModel />
          </TabsContent>

          <TabsContent value="dashboard" className="space-y-6">
            <DashboardOverview />
            <StatisticalInsights />
          </TabsContent>

          <TabsContent value="explorer" className="space-y-6 mt-6">
            <CorrelationExplorer />
          </TabsContent>

          <TabsContent value="network" className="space-y-6 mt-6">
            <NetworkAnalysis />
            <ChatLogsViewer />
          </TabsContent>

          <TabsContent value="student" className="mt-6">
            <StudentDrillDown />
          </TabsContent>

          <TabsContent value="import" className="mt-6">
            <DataImport />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
