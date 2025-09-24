import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { X, Edit, Mail, Phone, Calendar, User, GraduationCap } from "lucide-react";
import { format } from "date-fns";
import StudentNotes from "./StudentNotes";

export default function StudentDetails({ student, onClose, onEdit }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <Card className="bg-white shadow-2xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Student Details
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" onClick={() => onEdit(student)}>
                <Edit className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Profile Section */}
            <div className="flex items-center gap-4">
              <Avatar className="w-20 h-20 ring-4 ring-blue-100">
                <AvatarImage src={student.photo_url} alt={student.full_name} />
                <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xl">
                  {student.full_name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-800">{student.full_name}</h3>
                <p className="text-slate-600">ID: {student.student_id}</p>
                <Badge 
                  variant={student.status === 'active' ? 'default' : 'secondary'}
                  className={student.status === 'active' ? 'bg-green-100 text-green-700 mt-2' : 'mt-2'}
                >
                  {student.status}
                </Badge>
              </div>
            </div>

            {/* Information Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <GraduationCap className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-slate-600">Class</span>
                </div>
                <p className="font-semibold">{student.class_name}</p>
                {student.section && <p className="text-sm text-slate-600">Section {student.section}</p>}
              </div>

              {student.date_of_birth && (
                <div className="bg-slate-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-slate-600">Date of Birth</span>
                  </div>
                  <p className="font-semibold">
                    {format(new Date(student.date_of_birth), "MMM dd, yyyy")}
                  </p>
                </div>
              )}
            </div>

            {/* Contact Information */}
            <div className="space-y-3">
              <h4 className="font-semibold text-slate-800">Contact Information</h4>
              {student.email && (
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-700">{student.email}</span>
                </div>
              )}
              {student.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-700">{student.phone}</span>
                </div>
              )}
              {student.parent_contact && (
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-slate-500" />
                  <div>
                    <span className="text-slate-700">{student.parent_contact}</span>
                    <p className="text-xs text-slate-500">Parent/Guardian</p>
                  </div>
                </div>
              )}
            </div>
            
            <StudentNotes student={student} />

            {/* Registration Date */}
            <div className="pt-4 border-t">
              <p className="text-sm text-slate-500">
                Registered on {format(new Date(student.created_date), "MMMM dd, yyyy")}
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}