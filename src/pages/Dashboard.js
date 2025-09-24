import React, { useState, useEffect } from "react";
import { Student } from "../entities/Student";
import { AttendanceRecord } from "../entities/AttendanceRecord";
import { Class } from "../entities/Class";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Users, UserCheck, TrendingUp, Award } from "lucide-react";
import { format } from "date-fns";

import StatsCard from "../components/dashboard/StatsCard";
import AttendanceChart from "../components/dashboard/AttendanceChart";
import RecentActivity from "../components/dashboard/RecentActivity";
import QuickActions from "../components/dashboard/QuickActions";
import ConfigStatus from "../components/ConfigStatus";

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [classes, setClasses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [studentsData, attendanceData, classesData] = await Promise.all([
        Student.list(),
        AttendanceRecord.list("-created_date"),
        Class.list()
      ]);
      setStudents(studentsData);
      setAttendanceRecords(attendanceData);
      setClasses(classesData);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    }
    setIsLoading(false);
  };

  const getTodayAttendance = () => {
    const today = format(new Date(), "yyyy-MM-dd");
    return attendanceRecords.filter(record => record.attendance_date === today);
  };

  const getAttendanceRate = () => {
    const todayRecords = getTodayAttendance();
    const presentCount = todayRecords.filter(record => record.status === "present").length;
    const totalMarked = new Set(todayRecords.map(r => r.student_id)).size;
    return totalMarked > 0 ? ((presentCount / totalMarked) * 100) : 0;
  };

  return (
    <div className="bg-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Attendance Dashboard
          </h1>
          <p className="text-slate-600 mt-1">
            Welcome back! Here's your overview for {format(new Date(), "EEEE, MMMM do, yyyy")}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Students"
            value={students.length}
            icon={Users}
            color="blue"
            description="Registered students"
          />
          <StatsCard
            title="Today's Attendance"
            value={new Set(getTodayAttendance().map(r => r.student_id)).size}
            icon={UserCheck}
            color="green"
            description="Students marked today"
          />
          <StatsCard
            title="Attendance Rate"
            value={`${getAttendanceRate().toFixed(1)}%`}
            icon={TrendingUp}
            color="purple"
            description="Today's success rate"
          />
          <StatsCard
            title="Active Classes"
            value={classes.length}
            icon={Award}
            color="orange"
            description="Classes this semester"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Charts Section */}
          <div className="lg:col-span-2 space-y-6">
            <AttendanceChart 
              attendanceRecords={attendanceRecords} 
              isLoading={isLoading}
            />
            <QuickActions />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <ConfigStatus />
            <RecentActivity 
              attendanceRecords={attendanceRecords.slice(0, 10)} 
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}