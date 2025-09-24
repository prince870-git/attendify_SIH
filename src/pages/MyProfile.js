import React, { useState, useEffect } from "react";
import { User } from "../entities/User";
import { Student } from "../entities/Student";
import { AttendanceRecord } from "../entities/AttendanceRecord";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Mail, Phone, Calendar, User as UserIcon, GraduationCap, TrendingUp, TrendingDown, Clock } from "lucide-react";
import { format } from "date-fns";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

function StatCard({ title, value, icon: Icon, color }) {
    return (
        <Card className={`bg-white/80 backdrop-blur-sm shadow-lg border-l-4 ${color}`}>
            <CardContent className="p-4 flex items-center gap-4">
                <Icon className="w-8 h-8 text-slate-500" />
                <div>
                    <p className="text-2xl font-bold text-slate-800">{value}</p>
                    <p className="text-sm text-slate-600">{title}</p>
                </div>
            </CardContent>
        </Card>
    );
}

export default function MyProfilePage() {
    const [student, setStudent] = useState(null);
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const currentUser = await User.me();
                if (currentUser && currentUser.data?.student_id) {
                    const studentData = await Student.filter({ student_id: currentUser.data.student_id });
                    if (studentData.length > 0) {
                        setStudent(studentData[0]);
                        const records = await AttendanceRecord.filter({ student_id: currentUser.data.student_id }, "-attendance_date");
                        setAttendanceRecords(records);
                    }
                } else {
                     // If user has no student_id, maybe they are not a student.
                     // For demo, we can try finding student by email.
                     const studentData = await Student.filter({ email: currentUser.email });
                     if (studentData.length > 0) {
                        setStudent(studentData[0]);
                        await User.updateMyUserData({ student_id: studentData[0].student_id });
                        const records = await AttendanceRecord.filter({ student_id: studentData[0].student_id }, "-attendance_date");
                        setAttendanceRecords(records);
                    }
                }
            } catch (error) {
                console.error("Error fetching student data:", error);
            }
            setIsLoading(false);
        };
        fetchData();
    }, []);

    const attendanceSummary = () => {
        const summary = { present: 0, absent: 0, late: 0, excused: 0 };
        attendanceRecords.forEach(record => {
            if (summary.hasOwnProperty(record.status)) {
                summary[record.status]++;
            }
        });
        const total = attendanceRecords.length;
        const presentRate = total > 0 ? ((summary.present / total) * 100).toFixed(1) : 0;
        return { ...summary, total, presentRate };
    };

    const summary = attendanceSummary();
    const pieData = [
        { name: "Present", value: summary.present, color: "#10B981" },
        { name: "Absent", value: summary.absent, color: "#EF4444" },
        { name: "Late", value: summary.late, color: "#F59E0B" },
        { name: "Excused", value: summary.excused, color: "#3B82F6" },
    ];

    if (isLoading) {
        return <div className="p-8">Loading profile...</div>;
    }

    if (!student) {
        return (
            <div className="p-8 text-center">
                <h2 className="text-2xl font-bold">No Student Profile Found</h2>
                <p className="text-slate-600">Your account is not linked to a student profile. Please contact administration.</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0 overflow-hidden">
                    <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-600" />
                    <CardContent className="p-6">
                        <div className="flex items-end -mt-16 gap-4">
                            <Avatar className="w-32 h-32 ring-4 ring-white shadow-lg">
                                <AvatarImage src={student.photo_url} alt={student.full_name} />
                                <AvatarFallback className="bg-slate-300 text-4xl">
                                    {student.full_name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <h1 className="text-3xl font-bold text-slate-800">{student.full_name}</h1>
                                <p className="text-slate-600">ID: {student.student_id}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard title="Overall Attendance" value={`${summary.presentRate}%`} icon={TrendingUp} color="border-green-500" />
                    <StatCard title="Total Present" value={summary.present} icon={UserIcon} color="border-blue-500" />
                    <StatCard title="Total Absent" value={summary.absent} icon={TrendingDown} color="border-red-500" />
                    <StatCard title="Total Late" value={summary.late} icon={Clock} color="border-yellow-500" />
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0">
                            <CardHeader><CardTitle>Attendance History</CardTitle></CardHeader>
                            <CardContent>
                                <div className="space-y-2 max-h-96 overflow-y-auto">
                                    {attendanceRecords.map(record => (
                                        <div key={record.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                            <div>
                                                <p className="font-semibold">{record.subject}</p>
                                                <p className="text-sm text-slate-500">{format(new Date(record.attendance_date), "MMMM dd, yyyy")}</p>
                                            </div>
                                            <Badge variant={
                                                record.status === 'present' ? 'default' : 
                                                record.status === 'absent' ? 'destructive' :
                                                'secondary'
                                            } className={record.status === 'present' ? 'bg-green-100 text-green-700' : ''}>
                                                {record.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="space-y-6">
                        <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0">
                            <CardHeader><CardTitle>Attendance Overview</CardTitle></CardHeader>
                            <CardContent>
                                <div style={{width: '100%', height: 250}}>
                                <ResponsiveContainer>
                                    <PieChart>
                                        <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                            {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0">
                            <CardHeader><CardTitle>Profile Information</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                               <p className="flex items-center gap-2"><GraduationCap className="w-4 h-4 text-slate-500"/> {student.class_name} - Section {student.section}</p>
                               {student.email && <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-500"/> {student.email}</p>}
                               {student.phone && <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-500"/> {student.phone}</p>}
                               {student.date_of_birth && <p className="flex items-center gap-2"><Calendar className="w-4 h-4 text-slate-500"/> {format(new Date(student.date_of_birth), "MMMM dd, yyyy")}</p>}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}