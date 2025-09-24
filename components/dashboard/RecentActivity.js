import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, User } from "lucide-react";
import { format } from "date-fns";

export default function RecentActivity({ attendanceRecords, isLoading }) {
  if (isLoading) {
    return (
      <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse flex items-center gap-3">
                <div className="w-8 h-8 bg-slate-200 rounded-full" />
                <div className="flex-1 space-y-1">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-600" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {attendanceRecords.length > 0 ? (
            attendanceRecords.map((record, index) => (
              <div key={index} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  record.status === 'present' ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  <User className={`w-4 h-4 ${
                    record.status === 'present' ? 'text-green-600' : 'text-red-600'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{record.student_name}</p>
                  <p className="text-sm text-slate-500">{record.class_name}</p>
                </div>
                <div className="text-right">
                  <Badge variant={record.status === 'present' ? 'default' : 'destructive'} className="mb-1">
                    {record.status}
                  </Badge>
                  <p className="text-xs text-slate-500">
                    {format(new Date(record.attendance_date), "MMM dd")}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-slate-500 py-8">No attendance records yet</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}