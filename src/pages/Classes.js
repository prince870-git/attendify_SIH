import React, { useState, useEffect } from "react";
import { Class } from "../entities/Class";
import { Student } from "../entities/Student";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Plus, Users, BookOpen, Calendar, Edit, Trash2, GraduationCap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import ClassForm from "../components/classes/ClassForm";
import ClassCard from "../components/classes/ClassCard";
import SubjectManager from "../components/classes/SubjectManager";

export default function ClassesPage() {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const [classesData, studentsData] = await Promise.all([
      Class.list("-created_date"),
      Student.list()
    ]);
    setClasses(classesData);
    setStudents(studentsData);
    setIsLoading(false);
  };

  const handleFormSubmit = async (classData) => {
    if (editingClass) {
      await Class.update(editingClass.id, classData);
    } else {
      await Class.create(classData);
    }
    setShowForm(false);
    setEditingClass(null);
    loadData();
  };

  const handleDeleteClass = async (classId) => {
    if (window.confirm("Are you sure you want to delete this class?")) {
      await Class.delete(classId);
      loadData();
    }
  };

  const getStudentCount = (className, section) => {
    return students.filter(student => 
      student.class_name === className && 
      (!section || student.section === section)
    ).length;
  };

  const getTotalStudents = () => {
    return students.length;
  };

  const getTotalClasses = () => {
    return classes.length;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="text-center md:text-left">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Class Management
            </h1>
            <p className="text-slate-600 text-lg mt-2">
              Organize classes, subjects, and student enrollments
            </p>
          </div>
          <Button 
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
            size="lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create New Class
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0 hover:shadow-2xl transition-all duration-300">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <p className="text-3xl font-bold text-slate-800 mb-1">{getTotalClasses()}</p>
              <p className="text-slate-600">Total Classes</p>
            </CardContent>
          </Card>

          <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0 hover:shadow-2xl transition-all duration-300">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Users className="w-8 h-8 text-white" />
              </div>
              <p className="text-3xl font-bold text-slate-800 mb-1">{getTotalStudents()}</p>
              <p className="text-slate-600">Total Students</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-500 to-pink-500 shadow-xl border-0 hover:shadow-2xl transition-all duration-300">
            <CardContent className="p-6 text-center text-white">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <GraduationCap className="w-8 h-8 text-white" />
              </div>
              <p className="text-3xl font-bold mb-1">
                {getTotalStudents() > 0 ? Math.round(getTotalStudents() / Math.max(getTotalClasses(), 1)) : 0}
              </p>
              <p className="text-purple-100">Avg Students/Class</p>
            </CardContent>
          </Card>
        </div>

        {/* Class Form Modal */}
        <AnimatePresence>
          {showForm && (
            <ClassForm
              classData={editingClass}
              onSubmit={handleFormSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingClass(null);
              }}
            />
          )}
        </AnimatePresence>

        {/* Subject Manager Modal */}
        <AnimatePresence>
          {selectedClass && (
            <SubjectManager
              classData={selectedClass}
              onClose={() => setSelectedClass(null)}
              onUpdate={(updatedClass) => {
                Class.update(updatedClass.id, updatedClass);
                loadData();
              }}
            />
          )}
        </AnimatePresence>

        {/* Classes Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {isLoading ? (
              Array(6).fill(0).map((_, i) => (
                <Card key={i} className="animate-pulse bg-white/80 shadow-lg">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="h-6 bg-slate-200 rounded w-3/4" />
                      <div className="h-4 bg-slate-200 rounded w-1/2" />
                      <div className="space-y-2">
                        <div className="h-3 bg-slate-200 rounded" />
                        <div className="h-3 bg-slate-200 rounded w-2/3" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              classes.map((classItem) => (
                <ClassCard
                  key={classItem.id}
                  classData={classItem}
                  studentCount={getStudentCount(classItem.class_name, classItem.section)}
                  onEdit={() => {
                    setEditingClass(classItem);
                    setShowForm(true);
                  }}
                  onDelete={() => handleDeleteClass(classItem.id)}
                  onManageSubjects={() => setSelectedClass(classItem)}
                />
              ))
            )}
          </AnimatePresence>
        </div>

        {!isLoading && classes.length === 0 && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-12 h-12 text-slate-400" />
            </div>
            <h3 className="text-2xl font-semibold text-slate-800 mb-3">No Classes Yet</h3>
            <p className="text-slate-600 mb-6 max-w-md mx-auto">
              Start by creating your first class to organize students and subjects
            </p>
            <Button 
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg"
              size="lg"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create First Class
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}