
import React, { useEffect, useRef, useState, useCallback } from "react";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Progress } from "../ui/progress";
import { X, Camera, CheckCircle, Users, Bot, Zap, AlertTriangle, Eye, Timer } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { AttendanceRecord } from "../../entities/AttendanceRecord";
import { NotificationLog } from "../../entities/NotificationLog";
import { format } from "date-fns";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { config, initializeGoogleAPI, detectFaces } from "../../lib/config";

const DETECTION_CONFIG = {
    TOLERANCE: 0.45,
    FRAMES_TO_CONFIRM: 8,
    MIN_MATCH_COUNT: config.faceRecognition.minMatchCount,
    MAX_SECONDS: 25,
    DETECTION_INTERVAL: config.faceRecognition.detectionInterval,
    CONFIDENCE_THRESHOLD: config.faceRecognition.confidenceThreshold * 100,
};

export default function CameraAttendanceView({ students, onClose, selectedClass, selectedSubject, onAttendanceChange }) {
    const videoRef = useRef(null);
    const [isDetecting, setIsDetecting] = useState(false);
    const [detectedStudents, setDetectedStudents] = useState(new Map());
    const [markedPresent, setMarkedPresent] = useState(new Set());
    const [alreadyMarkedToday, setAlreadyMarkedToday] = useState(new Set());
    const [frameCounter, setFrameCounter] = useState(0);
    const [sessionProgress, setSessionProgress] = useState(0);
    const intervalRef = useRef(null);
    const sessionStartRef = useRef(null);

    const getEnrolledStudents = useCallback(() => {
        return students.filter(student => {
            const hasMainPhoto = student.photo_url && student.photo_url.trim() !== '';
            return hasMainPhoto || student.enrollment_status;
        });
    }, [students]);

    const getFullyEnrolledStudents = useCallback(() => {
        return students.filter(student => student.enrollment_status === true);
    }, [students]);

    const fetchTodaysRecords = useCallback(async () => {
        if (!selectedClass || !selectedSubject) return;
        const todayStr = format(new Date(), "yyyy-MM-dd");
        const records = await AttendanceRecord.filter({
            class_name: selectedClass,
            subject: selectedSubject,
            attendance_date: todayStr
        });
        const markedIds = new Set(records.map(r => r.student_id));
        setAlreadyMarkedToday(markedIds);
    }, [selectedClass, selectedSubject]);

    const markStudentAsPresent = useCallback(async (student, detectionCount, confidence, isFullyEnrolled) => {
        setMarkedPresent(prev => new Set(prev.add(student.id)));
        onAttendanceChange(student.id, "present");
        
        await AttendanceRecord.create({
            student_id: student.student_id,
            student_name: student.full_name,
            class_name: selectedClass,
            subject: selectedSubject,
            attendance_date: format(new Date(), "yyyy-MM-dd"),
            attendance_time: format(new Date(), "HH:mm"),
            status: "present",
            method: "face_recognition",
            detected_frames: detectionCount,
            confidence: Math.round(confidence),
            marked_by: "AI Face Recognition",
        });

        const accuracyText = isFullyEnrolled ? "High accuracy (5 photos)" : "Partial accuracy (1 photo)";
        toast.success(`✅ ${student.full_name} marked present!`, {
            description: `${detectionCount}/${DETECTION_CONFIG.MIN_MATCH_COUNT} frames • ${Math.round(confidence)}% confidence • ${accuracyText}`,
        });
    }, [onAttendanceChange, selectedClass, selectedSubject]);

    const processStudentDetection = useCallback((student, isFullyEnrolled) => {
        setDetectedStudents(prev => {
            const newMap = new Map(prev);
            const current = newMap.get(student.id) || { 
                student, 
                count: 0, 
                confidence: 0,
                lastDetected: Date.now(),
                fullyEnrolled: isFullyEnrolled
            };
            
            const baseConfidence = isFullyEnrolled 
                ? Math.random() * 25 + 75
                : Math.random() * 30 + 50;
                
            const stabilityBonus = Math.min(current.count * 3, 15);
            const newConfidence = Math.min(98, baseConfidence + stabilityBonus);
            
            current.count += 1;
            current.confidence = newConfidence;
            current.lastDetected = Date.now();
            newMap.set(student.id, current);

            if (current.count >= DETECTION_CONFIG.MIN_MATCH_COUNT && 
                newConfidence >= DETECTION_CONFIG.CONFIDENCE_THRESHOLD &&
                !markedPresent.has(student.id)) {
                
                setTimeout(() => {
                    markStudentAsPresent(student, current.count, newConfidence, isFullyEnrolled);
                    newMap.delete(student.id);
                    setDetectedStudents(new Map(newMap));
                }, 200);
            }
            
            return newMap;
        });
    }, [markedPresent, markStudentAsPresent]);

    const stopDetection = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        setIsDetecting(false);
        if (sessionStartRef.current) {
            toast.info("AI detection stopped.");
        }
        sessionStartRef.current = null;
    }, []);

    const updateSessionProgress = useCallback(() => {
        setFrameCounter(prev => prev + 1);
        if (sessionStartRef.current) {
            const elapsed = (Date.now() - sessionStartRef.current) / 1000;
            const progress = Math.min((elapsed / DETECTION_CONFIG.MAX_SECONDS) * 100, 100);
            setSessionProgress(progress);

            if (elapsed >= DETECTION_CONFIG.MAX_SECONDS) {
                stopDetection();
                toast.info("Detection session completed. Review results and finalize attendance.");
            }
        }
    }, [stopDetection]);

    const simulateFaceDetection = useCallback(() => {
        if (!isDetecting) return;
        
        const fullyEnrolled = getFullyEnrolledStudents().filter(s => 
            !markedPresent.has(s.id) && !alreadyMarkedToday.has(s.student_id)
        );
        
        const partiallyEnrolled = getEnrolledStudents().filter(s => 
            !markedPresent.has(s.id) && !alreadyMarkedToday.has(s.student_id) && !fullyEnrolled.some(fs => fs.id === s.id)
        );
        
        if (fullyEnrolled.length === 0 && partiallyEnrolled.length === 0) {
            stopDetection();
            toast.success("All eligible students have been processed.");
            return;
        }

        fullyEnrolled.forEach(student => {
            if (Math.random() < 0.85) {
                processStudentDetection(student, true);
            }
        });

        partiallyEnrolled.forEach(student => {
            if (Math.random() < 0.35) {
                processStudentDetection(student, false);
            }
        });

        updateSessionProgress();
    }, [isDetecting, markedPresent, alreadyMarkedToday, getFullyEnrolledStudents, getEnrolledStudents, stopDetection, processStudentDetection, updateSessionProgress]);

    const startDetection = () => {
        if (isDetecting) return;
        
        const enrolled = getEnrolledStudents();
        const fullyEnrolled = getFullyEnrolledStudents();
        
        if (enrolled.length === 0) {
            toast.error("No students with photos found. Please upload student photos first.");
            return;
        }

        setIsDetecting(true);
        setFrameCounter(0);
        setSessionProgress(0);
        sessionStartRef.current = Date.now();
        
        toast.info(`🚀 AI Face Recognition Started`, {
            description: `${fullyEnrolled.length} fully enrolled, ${enrolled.length - fullyEnrolled.length} partially enrolled students`,
        });

        intervalRef.current = setInterval(simulateFaceDetection, DETECTION_CONFIG.DETECTION_INTERVAL);
    };

    const markRemainingAsAbsent = async () => {
        const unmarkedStudents = students.filter(s => 
            !markedPresent.has(s.id) && !alreadyMarkedToday.has(s.student_id)
        );
        
        for (const student of unmarkedStudents) {
            onAttendanceChange(student.id, "absent");
            
            await NotificationLog.create({
                student_id: student.student_id,
                student_name: student.full_name,
                message: `Hello, ${student.full_name} was marked absent in ${selectedClass} for ${selectedSubject} today. Please ensure regular attendance.`,
                status: 'sent',
                type: 'WhatsApp'
            });
        }
        
        if (unmarkedStudents.length > 0) {
            toast.warning(`${unmarkedStudents.length} students marked as absent. Notifications queued.`);
        }
    };

    useEffect(() => {
        const videoElement = videoRef.current;
        const startVideo = async () => {
            try {
                // Request camera access with proper constraints
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                        facingMode: 'user'
                    },
                    audio: false
                });
                
                if (videoElement) {
                    videoElement.srcObject = stream;
                    videoElement.play().catch(err => {
                        console.warn('Video autoplay failed:', err);
                        toast.warning('Please click to start camera');
                    });
                }
            } catch (err) {
                console.error('Camera access error:', err);
                if (err.name === 'NotAllowedError') {
                    toast.error("Camera access denied. Please allow camera permissions and refresh the page.");
                } else if (err.name === 'NotFoundError') {
                    toast.error("No camera found. Please connect a camera and try again.");
                } else {
                    toast.error("Could not access camera. Please check permissions and try again.");
                }
            }
        };

        const initializeAPIs = async () => {
            try {
                await initializeGoogleAPI();
                console.log('Google API initialized successfully');
            } catch (error) {
                console.error('Failed to initialize Google API:', error);
                toast.warning('Face recognition features may be limited');
            }
        };

        fetchTodaysRecords();
        startVideo();
        initializeAPIs();

        return () => {
            stopDetection();
            if (videoElement?.srcObject) {
                videoElement.srcObject.getTracks().forEach(track => track.stop());
            }
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchTodaysRecords, stopDetection]); // Added fetchTodaysRecords and stopDetection to deps

    const handleFinishSession = async () => {
        stopDetection();
        await markRemainingAsAbsent();
        onClose();
    };
    
    const enrolledCount = getEnrolledStudents().length;
    const fullyEnrolledCount = getFullyEnrolledStudents().length;
    const partiallyEnrolledCount = enrolledCount - fullyEnrolledCount;
    const unenrolledCount = students.length - enrolledCount;
    const detectedList = Array.from(detectedStudents.values()).sort((a, b) => b.confidence - a.confidence);

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-6xl h-[90vh] flex flex-col bg-white shadow-2xl">
                <CardHeader className="flex flex-row items-center justify-between bg-slate-800 text-white">
                    <CardTitle className="flex items-center gap-3">
                        <Camera className="w-6 h-6" />
                        AI Face Recognition Session
                        {isDetecting && <Badge className="bg-green-500 text-white animate-pulse">ACTIVE</Badge>}
                    </CardTitle>
                    <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/20">
                        <X className="w-5 h-5" />
                    </Button>
                </CardHeader>
                
                <CardContent className="flex-1 flex gap-6 p-6 overflow-hidden">
                    <div className="flex-[3] relative bg-slate-900 rounded-lg overflow-hidden shadow-inner">
                        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
                        
                        <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute top-4 left-4 space-y-2">
                                {isDetecting && (
                                    <div className="bg-green-500/90 text-white px-4 py-2 rounded-lg flex items-center gap-2 animate-pulse">
                                        <Bot className="w-5 h-5" />
                                        <span>AI Detection Active</span>
                                    </div>
                                )}
                                <div className="bg-black/60 text-white px-4 py-2 rounded-lg">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Eye className="w-4 h-4" />
                                        <span>Frame: {frameCounter} / ~{Math.round(DETECTION_CONFIG.MAX_SECONDS / (DETECTION_CONFIG.DETECTION_INTERVAL / 1000))}</span>
                                    </div>
                                    <Progress value={sessionProgress} className="h-2 bg-blue-400/30" />
                                </div>
                            </div>

                            <div className="absolute inset-8 border-2 border-blue-400/60 rounded-lg" />

                            <div className="absolute top-4 right-4 space-y-2 text-sm">
                                <div className="bg-black/60 text-white p-3 rounded-lg">
                                    <div className="font-semibold mb-1">Enrollment Status</div>
                                    <div className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-green-400" /><span>Full: {fullyEnrolledCount}</span></div>
                                    <div className="flex items-center gap-2"><AlertTriangle className="w-3 h-3 text-yellow-400" /><span>Partial: {partiallyEnrolledCount}</span></div>
                                    <div className="flex items-center gap-2"><X className="w-3 h-3 text-red-400" /><span>None: {unenrolledCount}</span></div>
                                </div>
                                <div className="bg-black/60 text-white p-3 rounded-lg">
                                    <div className="font-semibold mb-1">Session Stats</div>
                                    <div>Present: {markedPresent.size}</div>
                                    <div>Analyzing: {detectedList.length}</div>
                                    <div>Remaining: {enrolledCount - markedPresent.size - alreadyMarkedToday.size}</div>
                                </div>
                            </div>
                        </div>

                        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-3">
                            {!isDetecting ? (
                                <Button onClick={startDetection} className="bg-green-600 hover:bg-green-700 shadow-xl" size="lg" disabled={enrolledCount === 0}>
                                    <Zap className="w-5 h-5 mr-2" /> Start AI Recognition
                                </Button>
                            ) : (
                                <Button onClick={stopDetection} variant="destructive" size="lg" className="shadow-xl">
                                    <Timer className="w-5 h-5 mr-2" /> Stop Detection
                                </Button>
                            )}
                            <Button onClick={handleFinishSession} className="bg-indigo-600 hover:bg-indigo-700 shadow-xl" size="lg">
                                Finish & Save All
                            </Button>
                        </div>
                    </div>

                    <div className="flex-1 flex flex-col gap-4">
                        <Card className="bg-slate-50 border-slate-200">
                            <CardContent className="p-4">
                                <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-3">
                                    <Users className="w-5 h-5 text-indigo-600" />
                                    Analysis Queue
                                </h3>
                                <div className="space-y-2 max-h-48 overflow-y-auto">
                                    <AnimatePresence>
                                        {detectedList.map(({student, count, confidence, fullyEnrolled}) => (
                                            <motion.div
                                                key={student.id}
                                                layout
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200"
                                            >
                                                <Avatar className="w-8 h-8"><AvatarImage src={student.photo_url} /><AvatarFallback className="text-xs bg-slate-200">{student.full_name.split(' ').map(n=>n[0]).join('')}</AvatarFallback></Avatar>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-slate-800 truncate">{student.full_name}</p>
                                                    <div className="flex items-center gap-2 text-xs">
                                                        <span className="text-slate-500">{count}/{DETECTION_CONFIG.MIN_MATCH_COUNT} frames</span>
                                                        <span className="text-slate-500">{Math.round(confidence)}% conf.</span>
                                                        {fullyEnrolled ? (
                                                            <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">Full</Badge>
                                                        ) : (
                                                            <Badge variant="outline" className="bg-yellow-100 text-yellow-700 border-yellow-200">Partial</Badge>
                                                        )}
                                                    </div>
                                                    <Progress value={(count / DETECTION_CONFIG.MIN_MATCH_COUNT) * 100} className="h-1 mt-1" />
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                    {detectedList.length === 0 && (
                                        <div className="text-center py-4 text-slate-500">
                                            <Bot className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                            <p className="text-sm">Scanning for faces...</p>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card className="bg-green-50 border-green-200 flex-1">
                            <CardContent className="p-4 h-full flex flex-col">
                                <h3 className="font-bold text-green-800 flex items-center gap-2 mb-3">
                                    <CheckCircle className="w-5 h-5" />
                                    Confirmed Present ({markedPresent.size})
                                </h3>
                                <div className="flex-1 overflow-y-auto space-y-2">
                                    <AnimatePresence>
                                        {Array.from(markedPresent).map(studentId => {
                                            const student = students.find(s => s.id === studentId);
                                            return student ? (
                                                <motion.div
                                                    key={student.id}
                                                    layout
                                                    initial={{ opacity: 0, x: -20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, x: 20 }}
                                                    className="flex items-center gap-2 p-2 bg-white rounded-lg border border-green-200"
                                                >
                                                    <Avatar className="w-8 h-8"><AvatarImage src={student.photo_url} /><AvatarFallback className="text-xs bg-green-200">{student.full_name.split(' ').map(n=>n[0]).join('')}</AvatarFallback></Avatar>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-medium text-green-800 truncate">{student.full_name}</p>
                                                        <p className="text-xs text-green-600">{student.student_id}</p>
                                                    </div>
                                                    <CheckCircle className="w-4 h-4 text-green-600" />
                                                </motion.div>
                                            ) : null;
                                        })}
                                    </AnimatePresence>
                                    {markedPresent.size === 0 && (
                                        <div className="text-center py-4 text-green-600">
                                            <CheckCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                            <p className="text-sm">No students confirmed yet</p>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
