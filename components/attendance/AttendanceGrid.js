import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CheckCircle, XCircle, Clock, AlertTriangle } from "lucide-react";

const statusOptions = [
  { value: "present", label: "Present", icon: CheckCircle, color: "bg-green-500", bgColor: "bg-green-50", hoverColor: "hover:bg-green-100" },
  { value: "absent", label: "Absent", icon: XCircle, color: "bg-red-500", bgColor: "bg-red-50", hoverColor: "hover:bg-red-100" },
  { value: "late", label: "Late", icon: Clock, color: "bg-yellow-500", bgColor: "bg-yellow-50", hoverColor: "hover:bg-yellow-100" },
  { value: "excused", label: "Excused", icon: AlertTriangle, color: "bg-blue-500", bgColor: "bg-blue-50", hoverColor: "hover:bg-blue-100" }
];

export default function AttendanceGrid({ students, attendanceData, onAttendanceChange, isLoading }) {
  if (isLoading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array(8).fill(0).map((_, i) => (
          <Card key={i} className="animate-pulse bg-white/80 shadow-lg">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="h-14 bg-slate-200 rounded-full w-14" />
                <div className="h-6 bg-slate-200 rounded w-3/4" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-10 bg-slate-200 rounded" />
                  <div className="h-10 bg-slate-200 rounded" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <AnimatePresence>
        {students.map((student, index) => (
          <motion.div
            key={student.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -4 }}
            className="group"
          >
            <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0 hover:shadow-2xl transition-all duration-300 group-hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-6">
                  <Avatar className="w-14 h-14 ring-4 ring-blue-100 group-hover:ring-blue-200 transition-all">
                    <AvatarImage src={student.photo_url} alt={student.full_name} />
                    <AvatarFallback className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold text-lg">
                      {student.full_name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-800 truncate text-lg group-hover:text-indigo-600 transition-colors">
                      {student.full_name}
                    </h3>
                    <p className="text-sm text-slate-500">ID: {student.student_id}</p>
                    {student.email && (
                      <p className="text-xs text-slate-400 truncate">{student.email}</p>
                    )}
                  </div>
                  {attendanceData[student.id] && (
                    <Badge 
                      variant="secondary"
                      className={`${statusOptions.find(opt => opt.value === attendanceData[student.id])?.bgColor} font-semibold`}
                    >
                      {attendanceData[student.id]}
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {statusOptions.map((option) => {
                    const Icon = option.icon;
                    const isSelected = attendanceData[student.id] === option.value;
                    return (
                      <Button
                        key={option.value}
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        onClick={() => onAttendanceChange(student.id, option.value)}
                        className={`flex items-center justify-center gap-2 h-12 font-semibold transition-all duration-200 ${
                          isSelected 
                            ? `${option.color} hover:${option.color} text-white shadow-lg scale-105` 
                            : `${option.hoverColor} hover:shadow-md hover:scale-102`
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {option.label}
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}