import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Users, Edit, Trash2, Settings, GraduationCap } from "lucide-react";

export default function ClassCard({ classData, studentCount, onEdit, onDelete, onManageSubjects }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0 hover:shadow-2xl transition-all duration-300 group">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg group-hover:text-indigo-600 transition-colors">
                  {classData.class_name}
                </CardTitle>
                {classData.section && (
                  <Badge variant="outline" className="mt-1">
                    Section {classData.section}
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={onEdit}
                className="opacity-0 group-hover:opacity-100 hover:bg-blue-50 hover:text-blue-600 transition-all"
              >
                <Edit className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={onDelete}
                className="opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Teacher Info */}
          {classData.teacher_name && (
            <div className="text-sm text-slate-600">
              <strong>Teacher:</strong> {classData.teacher_name}
            </div>
          )}

          {/* Student Count */}
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-slate-500" />
              <span className="text-sm text-slate-600">Students</span>
            </div>
            <Badge className="bg-blue-100 text-blue-700">
              {studentCount}
            </Badge>
          </div>

          {/* Subjects */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-slate-500" />
              <span className="text-sm font-medium text-slate-700">Subjects</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {classData.subjects && classData.subjects.length > 0 ? (
                classData.subjects.slice(0, 3).map((subject, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {subject}
                  </Badge>
                ))
              ) : (
                <span className="text-xs text-slate-400">No subjects added</span>
              )}
              {classData.subjects && classData.subjects.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{classData.subjects.length - 3} more
                </Badge>
              )}
            </div>
          </div>

          {/* Academic Year */}
          <div className="text-xs text-slate-500">
            Academic Year: {classData.academic_year}
          </div>

          {/* Actions */}
          <div className="pt-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={onManageSubjects}
            >
              <Settings className="w-4 h-4 mr-2" />
              Manage Subjects
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}