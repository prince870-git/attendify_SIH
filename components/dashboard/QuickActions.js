import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { UserPlus, UserCheck, FileText, Users, Zap } from "lucide-react";

const quickActions = [
  {
    title: "Add New Student",
    description: "Register a new student with photo",
    icon: UserPlus,
    href: createPageUrl("Students") + "?action=add",
    gradient: "from-blue-500 to-cyan-500"
  },
  {
    title: "Mark Attendance",
    description: "Quick attendance marking",
    icon: UserCheck,
    href: createPageUrl("Attendance"),
    gradient: "from-green-500 to-emerald-500"
  },
  {
    title: "View Reports",
    description: "Generate attendance reports",
    icon: FileText,
    href: createPageUrl("Reports"),
    gradient: "from-purple-500 to-pink-500"
  },
  {
    title: "Manage Classes",
    description: "Create and organize classes",
    icon: Users,
    href: createPageUrl("Classes"),
    gradient: "from-orange-500 to-red-500"
  }
];

export default function QuickActions() {
  return (
    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-blue-600" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <Link key={index} to={action.href}>
              <Button
                variant="outline"
                className="h-24 w-full flex flex-col items-center justify-center gap-2 hover:shadow-lg transition-all duration-300 border-0 bg-gradient-to-br from-slate-50 to-white hover:scale-105"
              >
                <div className={`p-2 rounded-lg bg-gradient-to-r ${action.gradient}`}>
                  <action.icon className="w-5 h-5 text-white" />
                </div>
                <div className="text-center">
                  <p className="font-semibold text-sm">{action.title}</p>
                  <p className="text-xs text-slate-500">{action.description}</p>
                </div>
              </Button>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}