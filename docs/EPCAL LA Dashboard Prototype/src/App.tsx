import { DashboardHeader } from "./components/dashboard-header";
import { DashboardOverview } from "./components/dashboard-overview";
import { ConstructDetails } from "./components/construct-details";
import { ChatLogsViewer } from "./components/chat-logs-viewer";
import { LogicModel } from "./components/logic-model";
import { NetworkAnalysis } from "./components/network-analysis";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";

export default function App() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <DashboardHeader />
        
        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3">
            <TabsTrigger value="logic-model">Logic Model</TabsTrigger>
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="network">Network Analysis</TabsTrigger>
          </TabsList>
          
          <TabsContent value="logic-model" className="mt-6">
            <LogicModel />
          </TabsContent>
          
          <TabsContent value="dashboard" className="space-y-6">
            <DashboardOverview />
            <ConstructDetails />
            <ChatLogsViewer />
          </TabsContent>
          
          <TabsContent value="network" className="mt-6">
            <NetworkAnalysis />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}