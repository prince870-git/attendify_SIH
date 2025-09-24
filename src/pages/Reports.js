import React, { useState, useEffect } from "react";
import { AttendanceRecord } from "../entities/AttendanceRecord";
import { Student } from "../entities/Student";
import { Class } from "../entities/Class";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Badge } from "../components/ui/badge";
import { Calendar, Download, TrendingUp, Users, Clock, FileText, BarChart3 } from "lucide-react";
import { format, startOfMonth, endOfMonth, subDays, isWithinInterval } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

import AttendanceHeatmap from "../components/reports/AttendanceHeatmap";
import StudentPerformanceTable from "../components/reports/StudentPerformanceTable";
import ReportFilters from "../components/reports/ReportFilters";

export default function ReportsPage() {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [filters, setFilters] = useState({
    class: "all",
    dateRange: "month",
    student: "all"
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReportData();
  }, []);

  const loadReportData = async () => {
    setIsLoading(true);
    const [recordsData, studentsData, classesData] = await Promise.all([
      AttendanceRecord.list("-attendance_date"),
      Student.list(),
      Class.list()
    ]);
    setAttendanceRecords(recordsData);
    setStudents(studentsData);
    setClasses(classesData);
    setIsLoading(false);
  };

  const getFilteredData = () => {
    let filtered = attendanceRecords;

    // Filter by class
    if (filters.class !== "all") {
      filtered = filtered.filter(record => record.class_name === filters.class);
    }
    
    // Filter by student
    if(filters.student !== "all") {
        filtered = filtered.filter(record => record.student_id === filters.student);
    }

    // Filter by date range
    if (filters.dateRange !== 'all') {
        const now = new Date();
        let startDate, endDate;
        
        switch (filters.dateRange) {
          case "week":
            startDate = subDays(now, 7);
            endDate = now;
            break;
          case "month":
            startDate = startOfMonth(now);
            endDate = endOfMonth(now);
            break;
          case "year":
            startDate = new Date(now.getFullYear(), 0, 1);
            endDate = now;
            break;
          default:
            return filtered;
        }
    
        filtered = filtered.filter(record => {
          const recordDate = new Date(record.attendance_date);
          return isWithinInterval(recordDate, { start: startDate, end: endDate });
        });
    }


    return filtered;
  };

  const exportToCsv = () => {
    const data = getFilteredData();
    const headers = "Student ID,Student Name,Class,Section,Subject,Date,Time,Status,Method\n";
    const rows = data.map(row => 
        [
            `"${row.student_id}"`,
            `"${row.student_name}"`,
            `"${row.class_name}"`,
            `"${row.section}"`,
            `"${row.subject}"`,
            `"${row.attendance_date}"`,
            `"${row.attendance_time}"`,
            `"${row.status}"`,
            `"${row.method}"`
        ].join(',')
    ).join('\n');

    const csvContent = "data:text/csv;charset=utf-8," + headers + rows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "attendance_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generateSummaryStats = () => {
    const filtered = getFilteredData();
    const totalRecords = filtered.length;
    const presentCount = filtered.filter(r => r.status === "present").length;
    const absentCount = filtered.filter(r => r.status === "absent").length;
    const lateCount = filtered.filter(r => r.status === "late").length;

    return {
      totalRecords,
      presentCount,
      absentCount,
      lateCount,
      attendanceRate: totalRecords > 0 ? ((presentCount / totalRecords) * 100).toFixed(1) : 0
    };
  };

  const generateTrendData = () => {
    const filtered = getFilteredData();
    const dateMap = {};

    filtered.forEach(record => {
      const date = record.attendance_date;
      if (!dateMap[date]) {
        dateMap[date] = { date: format(new Date(date), "MMM dd"), present: 0, absent: 0, late: 0, total: 0 };
      }
      if(record.status) {
        dateMap[date][record.status]++;
        dateMap[date].total++;
      }
    });

    return Object.values(dateMap).sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  const stats = generateSummaryStats();
  const trendData = generateTrendData();

  const pieData = [
    { name: "Present", value: stats.presentCount, color: "#10B981" },
    { name: "Absent", value: stats.absentCount, color: "#EF4444" },
    { name: "Late", value: stats.lateCount, color: "#F59E0B" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
            Attendance Analytics
          </h1>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto">
            Comprehensive insights and reports to track student attendance patterns and performance
          </p>
        </div>

        {/* Filters */}
        <ReportFilters 
          filters={filters}
          onFiltersChange={setFilters}
          classes={classes}
          students={students}
          onExport={exportToCsv}
        />

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0 hover:shadow-2xl transition-all duration-300">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <p className="text-3xl font-bold text-slate-800">{stats.totalRecords}</p>
              <p className="text-slate-600 text-sm">Total Records</p>
            </CardContent>
          </Card>

          <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0 hover:shadow-2xl transition-all duration-300">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-white" />
              </div>
              <p className="text-3xl font-bold text-slate-800">{stats.presentCount}</p>
              <p className="text-slate-600 text-sm">Present</p>
            </CardContent>
          </Card>

          <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0 hover:shadow-2xl transition-all duration-300">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <p className="text-3xl font-bold text-slate-800">{stats.absentCount}</p>
              <p className="text-slate-600 text-sm">Absent</p>
            </CardContent>
          </Card>

          <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0 hover:shadow-2xl transition-all duration-300">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <p className="text-3xl font-bold text-slate-800">{stats.lateCount}</p>
              <p className="text-slate-600 text-sm">Late</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 shadow-xl border-0 hover:shadow-2xl transition-all duration-300">
            <CardContent className="p-6 text-center text-white">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <p className="text-3xl font-bold">{stats.attendanceRate}%</p>
              <p className="text-indigo-100 text-sm">Attendance Rate</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Trend Chart */}
          <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Attendance Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip contentStyle={{ backgroundColor: 'white', border: 'none', borderRadius: '12px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }} />
                    <Line type="monotone" dataKey="present" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="absent" stroke="#EF4444" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Pie Chart */}
          <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-600" />
                Attendance Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Tables */}
        <div className="space-y-6">
          <AttendanceHeatmap data={getFilteredData()} />
          <StudentPerformanceTable 
            attendanceData={getFilteredData()} 
            students={students}
            filters={filters}
          />
        </div>
      </div>
    </div>
  );
}