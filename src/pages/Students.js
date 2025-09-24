import React, { useState, useEffect, useMemo } from "react";
import { Student } from "../entities/Student";
import { UploadFile } from "../integrations/Core";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Search, Plus, Upload, Users, Edit, Eye } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import StudentForm from "../components/students/StudentForm";
import StudentCard from "../components/students/StudentCard";
import StudentDetails from "../components/students/StudentDetails";

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClass, setSelectedClass] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setIsLoading(true);
    const data = await Student.list("-created_date");
    setStudents(data);
    setIsLoading(false);
  };

  const filteredStudents = useMemo(() => {
    let filtered = students;
    
    if (searchTerm) {
      filtered = filtered.filter(student => 
        student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.student_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedClass !== "all") {
      filtered = filtered.filter(student => student.class_name === selectedClass);
    }
    
    return filtered;
  }, [students, searchTerm, selectedClass]);

  const handleFormSubmit = async (studentData) => {
    if (editingStudent) {
      await Student.update(editingStudent.id, studentData);
    } else {
      await Student.create(studentData);
    }
    setShowForm(false);
    setEditingStudent(null);
    loadStudents();
  };

  const getUniqueClasses = () => {
    return [...new Set(students.map(student => student.class_name))];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Student Management</h1>
            <p className="text-slate-600 mt-1">Manage student profiles and information</p>
          </div>
          <Button 
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add New Student
          </Button>
        </div>

        {/* Stats and Search */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="bg-white/80 backdrop-blur-sm shadow-lg border-0">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-white" />
              </div>
              <p className="text-2xl font-bold text-slate-800">{students.length}</p>
              <p className="text-slate-600 text-sm">Total Students</p>
            </CardContent>
          </Card>

          <div className="md:col-span-3 space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search students by name, ID, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/80 backdrop-blur-sm border-slate-200"
                />
              </div>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="px-4 py-2 border border-slate-200 rounded-lg bg-white/80 backdrop-blur-sm"
              >
                <option value="all">All Classes</option>
                {getUniqueClasses().map(className => (
                  <option key={className} value={className}>{className}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Student Form Modal */}
        <AnimatePresence>
          {showForm && (
            <StudentForm
              student={editingStudent}
              onSubmit={handleFormSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingStudent(null);
              }}
            />
          )}
        </AnimatePresence>

        {/* Student Details Modal */}
        <AnimatePresence>
          {selectedStudent && (
            <StudentDetails
              student={selectedStudent}
              onClose={() => setSelectedStudent(null)}
              onEdit={(student) => {
                setSelectedStudent(null);
                setEditingStudent(student);
                setShowForm(true);
              }}
            />
          )}
        </AnimatePresence>

        {/* Students Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {isLoading ? (
              Array(8).fill(0).map((_, i) => (
                <Card key={i} className="animate-pulse bg-white/80">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-slate-200 rounded-full" />
                      <div className="space-y-2 flex-1">
                        <div className="h-4 bg-slate-200 rounded w-3/4" />
                        <div className="h-3 bg-slate-200 rounded w-1/2" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-slate-200 rounded" />
                      <div className="h-3 bg-slate-200 rounded w-2/3" />
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              filteredStudents.map((student) => (
                <StudentCard
                  key={student.id}
                  student={student}
                  onView={() => setSelectedStudent(student)}
                  onEdit={() => {
                    setEditingStudent(student);
                    setShowForm(true);
                  }}
                />
              ))
            )}
          </AnimatePresence>
        </div>

        {!isLoading && filteredStudents.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">No Students Found</h3>
            <p className="text-slate-600 mb-4">
              {searchTerm || selectedClass !== "all" 
                ? "Try adjusting your search filters" 
                : "Start by adding your first student"}
            </p>
            <Button 
              onClick={() => setShowForm(true)}
              variant="outline"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Student
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}