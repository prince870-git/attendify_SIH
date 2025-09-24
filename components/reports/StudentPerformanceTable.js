import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, TrendingUp, TrendingDown } from "lucide-react";

export default function StudentPerformanceTable({ attendanceData, students, filters }) {
  const calculateStudentStats = () => {
    const studentStats = {};

    attendanceData.forEach(record => {
      if (!studentStats[record.student_id]) {
        const student = students.find(s => s.student_id === record.student_id);
        studentStats[record.student_id] = {
          student,
          present: 0,
          absent: 0,
          late: 0,
          total: 0
        };
      }
      
      studentStats[record.student_id][record.status]++;
      studentStats[record.student_id].total++;
    });

    return Object.values(studentStats).map(stats => ({
      ...stats,
      attendanceRate: stats.total > 0 ? ((stats.present / stats.total) * 100).toFixed(1) : 0
    })).sort((a, b) => b.attendanceRate - a.attendanceRate);
  };

  const studentStats = calculateStudentStats();

  const getPerformanceBadge = (rate) => {
    if (rate >= 90) return { variant: "default", color: "bg-green-100 text-green-700", label: "Excellent" };
    if (rate >= 75) return { variant: "secondary", color: "bg-blue-100 text-blue-700", label: "Good" };
    if (rate >= 50) return { variant: "outline", color: "bg-yellow-100 text-yellow-700", label: "Average" };
    return { variant: "destructive", color: "bg-red-100 text-red-700", label: "Poor" };
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="w-5 h-5 text-indigo-600" />
          Student Performance Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left p-3 font-semibold text-slate-700">Student</th>
                <th className="text-center p-3 font-semibold text-slate-700">Present</th>
                <th className="text-center p-3 font-semibold text-slate-700">Absent</th>
                <th className="text-center p-3 font-semibold text-slate-700">Late</th>
                <th className="text-center p-3 font-semibold text-slate-700">Total</th>
                <th className="text-center p-3 font-semibold text-slate-700">Rate</th>
                <th className="text-center p-3 font-semibold text-slate-700">Performance</th>
              </tr>
            </thead>
            <tbody>
              {studentStats.slice(0, 20).map((stats, index) => {
                const performance = getPerformanceBadge(stats.attendanceRate);
                return (
                  <tr key={stats.student?.id || index} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={stats.student?.photo_url} />
                          <AvatarFallback className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm">
                            {stats.student?.full_name?.split(' ').map(n => n[0]).join('').substring(0, 2) || 'ST'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-slate-800">{stats.student?.full_name || 'Unknown'}</p>
                          <p className="text-sm text-slate-500">{stats.student?.student_id || 'N/A'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-center p-3">
                      <span className="inline-flex items-center gap-1 text-green-600 font-semibold">
                        <TrendingUp className="w-4 h-4" />
                        {stats.present}
                      </span>
                    </td>
                    <td className="text-center p-3">
                      <span className="inline-flex items-center gap-1 text-red-600 font-semibold">
                        <TrendingDown className="w-4 h-4" />
                        {stats.absent}
                      </span>
                    </td>
                    <td className="text-center p-3">
                      <span className="text-yellow-600 font-semibold">{stats.late}</span>
                    </td>
                    <td className="text-center p-3">
                      <span className="text-slate-800 font-semibold">{stats.total}</span>
                    </td>
                    <td className="text-center p-3">
                      <span className="text-lg font-bold text-slate-800">{stats.attendanceRate}%</span>
                    </td>
                    <td className="text-center p-3">
                      <Badge className={performance.color}>
                        {performance.label}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {studentStats.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-500">No attendance data found for the selected filters</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}