import React, { useState, useEffect } from "react";
import { Student } from "../entities/Student";
import { AttendanceRecord } from "../entities/AttendanceRecord";
import { Class } from "../entities/Class";
import { NotificationLog } from "../entities/NotificationLog";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { UserCheck, Search, CheckCircle, X, Users, Camera, Brain, Save } from "lucide-react";
import { format } from "date-fns";
import { AnimatePresence } from "framer-motion";

import AttendanceGrid from "../components/attendance/AttendanceGrid";
import CameraAttendanceView from "../components/attendance/CameraAttendanceView";
import AIAssistant from "../components/attendance/AIAssistant";
import { toast } from "sonner";

export default function AttendancePage() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [attendanceData, setAttendanceData] = useState({});
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [viewMode, setViewMode] = useState("list"); // 'list' or 'camera'
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setIsLoading(true);
    const [studentsData, classesData] = await Promise.all([
      Student.list(),
      Class.list()
    ]);
    setStudents(studentsData);
    setClasses(classesData);
    setIsLoading(false);
  };
  
  const fetchClassAttendance = async (className, subjectName, date) => {
    if (!className || !subjectName || !date) return;
    const records = await AttendanceRecord.filter({
      class_name: className,
      subject: subjectName,
      attendance_date: date
    });
    
    const newAttendanceData = {};
    records.forEach(record => {
      const student = students.find(s => s.student_id === record.student_id);
      if(student) {
          newAttendanceData[student.id] = record.status;
      }
    });
    setAttendanceData(newAttendanceData);
  }

  useEffect(() => {
    if (getSelectedClass()) {
      fetchClassAttendance(getSelectedClass()?.class_name, selectedSubject, attendanceDate);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClass, selectedSubject, attendanceDate, students]);

  const filteredStudents = students.filter(student => {
    const classData = classes.find(c => c.id === selectedClass);
    const matchesClass = !selectedClass || student.class_name === classData?.class_name;
    const matchesSection = !selectedSection || student.section === selectedSection;
    const matchesSearch = !searchTerm ||
      student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.student_id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesClass && matchesSection && matchesSearch;
  });

  const handleAttendanceChange = (studentId, status) => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const saveAttendance = async () => {
    const classData = classes.find(c => c.id === selectedClass);
    if (!classData || !selectedSubject) {
      toast.error("Please select class and subject");
      return;
    }

    setIsSaving(true);
    try {
      const existingRecords = await AttendanceRecord.filter({
        attendance_date: attendanceDate,
        class_name: classData.class_name,
        section: selectedSection,
        subject: selectedSubject,
      });
      const markedStudentIds = existingRecords.map(r => r.student_id);

      const recordsToProcess = filteredStudents.filter(s => !markedStudentIds.includes(s.student_id));
      
      for (const student of recordsToProcess) {
        const status = attendanceData[student.id] || "absent";
        await AttendanceRecord.create({
          student_id: student.student_id,
          student_name: student.full_name,
          class_name: classData.class_name,
          section: selectedSection,
          subject: selectedSubject,
          attendance_date: attendanceDate,
          attendance_time: format(new Date(), "HH:mm"),
          status: status,
          method: viewMode === 'camera' ? "face_recognition" : "manual",
          marked_by: "Teacher" // Should be dynamic from user session
        });

        if (status === "absent") {
          await NotificationLog.create({
            student_id: student.student_id,
            student_name: student.full_name,
            message: `Hello ${student.full_name}, you were marked absent today in ${classData.class_name}-${selectedSection} for ${selectedSubject}. Please attend regularly.`,
            status: 'sent',
            type: 'WhatsApp'
          });
        }
      }
      
      toast.success("Attendance saved successfully!");
      if (viewMode === 'camera') setViewMode('list');
      await fetchClassAttendance(classData.class_name, selectedSubject, attendanceDate);

    } catch (error) {
      console.error("Error saving attendance:", error);
      toast.error("Error saving attendance. Please try again.");
    }
    setIsSaving(false);
  };

  const getSelectedClass = () => classes.find(c => c.id === selectedClass);
  const getSectionsForClass = () => {
    const selected = getSelectedClass();
    if (!selected) return [];
    const sections = students
      .filter(s => s.class_name === selected.class_name)
      .map(s => s.section)
      .filter((v, i, a) => a.indexOf(v) === i); // unique
    return sections.sort();
  };
  
  const getSubjectsForClass = () => {
    const selected = getSelectedClass();
    return selected?.subjects || [];
  };
  
  const getPresentCount = () => {
    return Object.values(attendanceData).filter(status => status === "present").length;
  };

  const getAbsentCount = () => {
    const markedAbsent = Object.values(attendanceData).filter(status => status === "absent").length;
    const unmarkedButFiltered = filteredStudents.filter(s => !Object.keys(attendanceData).includes(s.id));
    return markedAbsent + unmarkedButFiltered.length;
  };

  if (viewMode === 'camera') {
    return (
      <CameraAttendanceView
        students={filteredStudents}
        onClose={() => setViewMode('list')}
        selectedClass={getSelectedClass()?.class_name}
        selectedSubject={selectedSubject}
        onAttendanceChange={handleAttendanceChange}
      />
    );
  }

  return (
    <div className="bg-slate-100 p-4 md:p-8 relative">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Smart Attendance System
          </h1>
          <p className="text-slate-600 mt-1">
            AI-powered attendance for {format(new Date(attendanceDate), "EEEE, MMMM do, yyyy")}
          </p>
        </div>

        {/* Controls */}
        <Card className="bg-white shadow-sm">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <UserCheck className="w-6 h-6 text-indigo-600" />
                Attendance Session
              </CardTitle>
              <div className="flex gap-3">
                <Button
                  onClick={() => setShowAIAssistant(!showAIAssistant)}
                  variant="outline"
                >
                  <Brain className="w-4 h-4 mr-2" />
                  AI Assistant
                </Button>
                <Button
                  onClick={() => setViewMode('camera')}
                  disabled={!selectedClass || !selectedSubject}
                  className="bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg"
                >
                  <Camera className="w-5 h-5 mr-2" />
                  Start AI Camera Session
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                <Input
                  type="date"
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Class</label>
                <Select value={selectedClass} onValueChange={ (value) => { setSelectedClass(value); setSelectedSection(''); setSelectedSubject('')}}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((classItem) => (
                      <SelectItem key={classItem.id} value={classItem.id}>
                        {classItem.class_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
               <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Section</label>
                <Select value={selectedSection} onValueChange={setSelectedSection} disabled={!selectedClass}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select section" />
                  </SelectTrigger>
                  <SelectContent>
                    {getSectionsForClass().map((section) => (
                      <SelectItem key={section} value={section}>
                        {section}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                <Select value={selectedSubject} onValueChange={setSelectedSubject} disabled={!selectedClass}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {getSubjectsForClass().map((subject) => (
                      <SelectItem key={subject} value={subject}>
                        {subject}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button
                  onClick={saveAttendance}
                  disabled={!selectedClass || !selectedSubject || isSaving}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isSaving ? 'Saving...' : 'Save Absentees'}
                </Button>
              </div>
            </div>

            {/* Search */}
            <div className="mt-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary Stats */}
        {selectedClass && (
          <div className="grid grid-cols-3 gap-6">
            <Card className="bg-white shadow-sm">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-full bg-blue-100">
                    <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-slate-800">{filteredStudents.length}</p>
                  <p className="text-slate-500">Total Students</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white shadow-sm">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-full bg-green-100">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-slate-800">{getPresentCount()}</p>
                  <p className="text-slate-500">Present</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white shadow-sm">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-full bg-red-100">
                  <X className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-slate-800">{getAbsentCount()}</p>
                  <p className="text-slate-500">Unmarked/Absent</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Students Grid */}
        {selectedClass ? (
          <AttendanceGrid
            students={filteredStudents}
            attendanceData={attendanceData}
            onAttendanceChange={handleAttendanceChange}
            isLoading={isLoading}
          />
        ) : (
          <Card className="bg-white shadow-sm">
            <CardContent className="p-16 text-center">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <UserCheck className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">Ready to Start</h3>
              <p className="text-slate-500 max-w-md mx-auto">Choose a class and subject above to begin marking attendance.</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* AI Assistant */}
      <AnimatePresence>
        {showAIAssistant && (
          <AIAssistant
            onClose={() => setShowAIAssistant(false)}
            students={students}
            selectedClass={getSelectedClass()?.class_name}
            selectedSubject={selectedSubject}
          />
        )}
      </AnimatePresence>
    </div>
  );
}