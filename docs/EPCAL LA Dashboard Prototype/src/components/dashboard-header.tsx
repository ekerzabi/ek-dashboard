import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Calendar, Users, Clock } from "lucide-react";

export function DashboardHeader() {
  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl mb-2">Learning Analytics Dashboard</h1>
            <p className="text-muted-foreground">
              Track student progress across reasoning, social interaction, language quality, engagement, and SEL skills
            </p>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Week 6 of 12</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">24 Active Students</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Last updated: 2 hours ago</span>
            </div>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              System Healthy
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}