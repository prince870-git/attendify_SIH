import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Save, BookOpen } from "lucide-react";

export default function SubjectManager({ classData, onClose, onUpdate }) {
  const [subjects, setSubjects] = useState(classData.subjects || []);
  const [newSubject, setNewSubject] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const addSubject = () => {
    if (newSubject.trim() && !subjects.includes(newSubject.trim())) {
      setSubjects([...subjects, newSubject.trim()]);
      setNewSubject("");
    }
  };

  const removeSubject = (subjectToRemove) => {
    setSubjects(subjects.filter(subject => subject !== subjectToRemove));
  };

  const handleSave = async () => {
    setIsUpdating(true);
    try {
      const updatedClass = {
        ...classData,
        subjects: subjects
      };
      await onUpdate(updatedClass);
      onClose();
    } catch (error) {
      console.error("Error updating subjects:", error);
    }
    setIsUpdating(false);
  };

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
        className="w-full max-w-lg"
      >
        <Card className="bg-white shadow-2xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Manage Subjects - {classData.class_name}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Add New Subject */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Add New Subject
              </label>
              <div className="flex gap-2">
                <Input
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="Enter subject name"
                  onKeyPress={(e) => e.key === 'Enter' && addSubject()}
                />
                <Button onClick={addSubject}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Current Subjects */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">
                Current Subjects ({subjects.length})
              </label>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {subjects.length > 0 ? (
                  subjects.map((subject, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <span className="font-medium text-slate-800">{subject}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSubject(subject)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <BookOpen className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <p>No subjects added yet</p>
                    <p className="text-sm">Add subjects using the form above</p>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button 
                onClick={handleSave}
                disabled={isUpdating}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
              >
                <Save className="w-4 h-4 mr-2" />
                {isUpdating ? 'Updating...' : 'Save Changes'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}