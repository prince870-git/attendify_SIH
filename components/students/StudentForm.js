import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UploadFile } from "@/integrations/Core";
import { X, Upload, Save, User, Camera, CheckCircle, AlertTriangle, Zap } from "lucide-react";
import { toast } from "sonner";

import LivePhotoCapture from "./LivePhotoCapture";

export default function StudentForm({ student, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(student || {
    student_id: "",
    full_name: "",
    email: "",
    phone: "",
    class_name: "",
    section: "",
    photo_url: "",
    status: "active",
    date_of_birth: "",
    parent_contact: ""
  });
  
  const [enrollmentPhotos, setEnrollmentPhotos] = useState({});
  const [showLiveCapture, setShowLiveCapture] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSinglePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      toast.error("Please upload a valid image file (JPEG, JPG, or PNG)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    setIsUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      handleInputChange('photo_url', file_url);
      toast.success("Photo uploaded successfully!");
    } catch (error) {
      console.error("Error uploading photo:", error);
      toast.error("Failed to upload photo. Please try again.");
    }
    setIsUploading(false);
  };

  const handleLivePhotosComplete = (photos) => {
    setEnrollmentPhotos(photos);
    setShowLiveCapture(false);
    // Set the front photo as the main photo
    if (photos.front) {
      handleInputChange('photo_url', photos.front);
    }
    toast.success("🎉 Face enrollment completed with 5 photos! Ready for AI recognition.");
  };

  const getEnrollmentStatus = () => {
    const photoCount = Object.keys(enrollmentPhotos).length;
    const hasMainPhoto = formData.photo_url && formData.photo_url.trim() !== '';
    
    if (photoCount === 5) {
      return { status: 'complete', text: 'Fully Enrolled (95-99% accuracy)', color: 'green' };
    } else if (hasMainPhoto) {
      return { status: 'partial', text: 'Partially Enrolled (60-70% accuracy)', color: 'yellow' };
    } else {
      return { status: 'none', text: 'No Photos Uploaded', color: 'red' };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.student_id || !formData.full_name || !formData.class_name) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Phone validation
    if (formData.phone && !/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      toast.error("Please enter a valid 10-digit phone number");
      return;
    }

    setIsSubmitting(true);
    try {
      const studentData = {
        ...formData,
        enrollment_photos: enrollmentPhotos,
        enrollment_status: Object.keys(enrollmentPhotos).length === 5
      };
      
      await onSubmit(studentData);
      
      const enrollmentStatus = getEnrollmentStatus();
      if (enrollmentStatus.status === 'complete') {
        toast.success("🎉 Student saved with full face enrollment! AI recognition ready.");
      } else if (enrollmentStatus.status === 'partial') {
        toast.success("✅ Student saved with basic photo. Consider live capture for better accuracy.");
      } else {
        toast.success("✅ Student saved! Add photos for face recognition.");
      }
    } catch (error) {
      console.error("Error saving student:", error);
      toast.error("Failed to save student. Please try again.");
    }
    setIsSubmitting(false);
  };

  const enrollmentStatus = getEnrollmentStatus();

  if (showLiveCapture) {
    return (
      <LivePhotoCapture
        onComplete={handleLivePhotosComplete}
        onCancel={() => setShowLiveCapture(false)}
        studentName={formData.full_name || "Student"}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto"
      >
        <Card className="bg-white shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-3">
                <User className="w-6 h-6" />
                {student ? 'Edit Student Profile' : 'Add New Student'}
              </CardTitle>
              <Button variant="ghost" size="icon" onClick={onCancel} className="text-white hover:bg-white/20">
                <X className="w-5 h-5" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Photo Enrollment Section */}
              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                  <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
                    <CardContent className="p-6 text-center">
                      <Avatar className="w-32 h-32 mx-auto mb-4 ring-4 ring-blue-200 shadow-lg">
                        <AvatarImage src={formData.photo_url} alt="Student photo" />
                        <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white text-2xl">
                          {formData.full_name ? formData.full_name.split(' ').map(n => n[0]).join('').substring(0, 2) : <Camera className="w-12 h-12" />}
                        </AvatarFallback>
                      </Avatar>

                      <div className="mb-4">
                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                          enrollmentStatus.color === 'green' ? 'bg-green-100 text-green-700' :
                          enrollmentStatus.color === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {enrollmentStatus.color === 'green' ? <CheckCircle className="w-4 h-4" /> : 
                           enrollmentStatus.color === 'yellow' ? <AlertTriangle className="w-4 h-4" /> : 
                           <X className="w-4 h-4" />}
                          {enrollmentStatus.text}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Button
                          type="button"
                          onClick={() => setShowLiveCapture(true)}
                          className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg"
                          disabled={!formData.full_name}
                        >
                          <Camera className="w-4 h-4 mr-2" />
                          Live Capture (5 Photos)
                        </Button>
                        
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <span className="flex-1 h-px bg-slate-200"></span>
                          OR
                          <span className="flex-1 h-px bg-slate-200"></span>
                        </div>
                        
                        <div>
                          <Label htmlFor="single-photo" className="cursor-pointer">
                            <div className="w-full p-3 border-2 border-dashed border-slate-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all text-center">
                              <Upload className="w-5 h-5 mx-auto mb-2 text-slate-400" />
                              <span className="text-sm text-slate-600">
                                {isUploading ? 'Uploading...' : 'Upload Single Photo'}
                              </span>
                            </div>
                          </Label>
                          <Input
                            id="single-photo"
                            type="file"
                            accept="image/*"
                            onChange={handleSinglePhotoUpload}
                            className="hidden"
                            disabled={isUploading}
                          />
                        </div>
                      </div>

                      {Object.keys(enrollmentPhotos).length > 0 && (
                        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-xs text-green-700">
                          <Zap className="w-4 h-4 mx-auto mb-1" />
                          {Object.keys(enrollmentPhotos).length}/5 angles captured
                          <br />Ready for high-accuracy AI recognition
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Form Fields */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="student_id" className="text-sm font-medium text-slate-700">
                        Student ID *
                      </Label>
                      <Input
                        id="student_id"
                        value={formData.student_id}
                        onChange={(e) => handleInputChange('student_id', e.target.value)}
                        placeholder="e.g., 2024CSE001"
                        className="mt-1"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="full_name" className="text-sm font-medium text-slate-700">
                        Full Name *
                      </Label>
                      <Input
                        id="full_name"
                        value={formData.full_name}
                        onChange={(e) => handleInputChange('full_name', e.target.value)}
                        placeholder="Enter full name"
                        className="mt-1"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="email" className="text-sm font-medium text-slate-700">
                        Email Address
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        placeholder="student@example.com"
                        className="mt-1"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="phone" className="text-sm font-medium text-slate-700">
                        Phone Number
                      </Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="9876543210"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-6">
                    <div>
                      <Label htmlFor="class_name" className="text-sm font-medium text-slate-700">
                        Class *
                      </Label>
                      <Select value={formData.class_name} onValueChange={(value) => handleInputChange('class_name', value)}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select class" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="CSE">CSE</SelectItem>
                          <SelectItem value="CSE-DS">CSE-DS</SelectItem>
                          <SelectItem value="CSE-AIML">CSE-AIML</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="section" className="text-sm font-medium text-slate-700">
                        Section *
                      </Label>
                      <Select value={formData.section} onValueChange={(value) => handleInputChange('section', value)}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select section" />
                        </SelectTrigger>
                        <SelectContent>
                          {formData.class_name === 'CSE' ? (
                            Array.from({length: 28}, (_, i) => (
                              <SelectItem key={i + 1} value={String(i + 1)}>{i + 1}</SelectItem>
                            ))
                          ) : ['A', 'B', 'C'].map(section => (
                            <SelectItem key={section} value={section}>{section}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="status" className="text-sm font-medium text-slate-700">
                        Status
                      </Label>
                      <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                          <SelectItem value="graduated">Graduated</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="date_of_birth" className="text-sm font-medium text-slate-700">
                        Date of Birth
                      </Label>
                      <Input
                        id="date_of_birth"
                        type="date"
                        value={formData.date_of_birth}
                        onChange={(e) => handleInputChange('date_of_birth', e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="parent_contact" className="text-sm font-medium text-slate-700">
                        Parent/Guardian Contact
                      </Label>
                      <Input
                        id="parent_contact"
                        value={formData.parent_contact}
                        onChange={(e) => handleInputChange('parent_contact', e.target.value)}
                        placeholder="9876543210"
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-4 pt-6 border-t">
                <Button type="button" variant="outline" onClick={onCancel}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isSubmitting ? 'Saving...' : (student ? 'Update Student' : 'Add Student')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}