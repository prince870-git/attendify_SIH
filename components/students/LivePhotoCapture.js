 
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Camera, CheckCircle, RotateCcw, Download, X, User, Zap } from "lucide-react";
import { UploadFile } from "@/integrations/Core";
import { toast } from "sonner";

const PHOTO_ANGLES = [
  { id: 'front', label: 'Front View', instruction: 'Look straight at the camera' },
  { id: 'left', label: 'Left Profile', instruction: 'Turn your head to the left' },
  { id: 'right', label: 'Right Profile', instruction: 'Turn your head to the right' },
  { id: 'up', label: 'Looking Up', instruction: 'Tilt your head slightly up' },
  { id: 'down', label: 'Looking Down', instruction: 'Tilt your head slightly down' }
];

export default function LivePhotoCapture({ onComplete, onCancel, studentName }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [currentAngleIndex, setCurrentAngleIndex] = useState(0);
  const [capturedPhotos, setCapturedPhotos] = useState({});
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const currentAngle = PHOTO_ANGLES[currentAngleIndex];
  const progress = (Object.keys(capturedPhotos).length / PHOTO_ANGLES.length) * 100;

  useEffect(() => {
    const videoElement = videoRef.current; // Capture ref value for cleanup
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' } 
        });
        if (videoElement) {
          videoElement.srcObject = stream;
          await videoElement.play();
          setIsCameraReady(true);
          toast.success("Camera activated!");
        }
      } catch (err) {
        toast.error("Could not access camera. Please check permissions.");
        console.error("Camera error:", err);
      }
    };
    startCamera();

    return () => {
      // Use the captured variable in the cleanup function
      if (videoElement?.srcObject) {
        videoElement.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = async () => {
    if (!isCameraReady || isProcessing || !videoRef.current || !canvasRef.current) return;

    setIsProcessing(true);
    toast.info(`Capturing ${currentAngle.label}...`);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);

    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9));

    if (!blob) {
      toast.error("Failed to capture image.");
      setIsProcessing(false);
      return;
    }

    try {
      const file = new File([blob], `${studentName}_${currentAngle.id}.jpg`, { type: 'image/jpeg' });
      const { file_url } = await UploadFile({ file });
      
      const newPhotos = { ...capturedPhotos, [currentAngle.id]: file_url };
      setCapturedPhotos(newPhotos);
      toast.success(`${currentAngle.label} saved!`);

      if (currentAngleIndex < PHOTO_ANGLES.length - 1) {
        setCurrentAngleIndex(currentAngleIndex + 1);
      } else {
        toast.success("All photos captured!");
        onComplete(newPhotos);
      }
    } catch (error) {
      toast.error(`Failed to upload ${currentAngle.label}. Please try again.`);
      console.error("Upload error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetake = (angleId) => {
    const index = PHOTO_ANGLES.findIndex(a => a.id === angleId);
    if (index !== -1) {
      setCurrentAngleIndex(index);
      const newPhotos = { ...capturedPhotos };
      delete newPhotos[angleId];
      setCapturedPhotos(newPhotos);
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-5xl"
      >
        <Card className="bg-white shadow-2xl border-0">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-3 text-slate-800">
              <Camera className="w-6 h-6 text-indigo-600" />
              Live Photo Enrollment for {studentName}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-5 h-5" />
            </Button>
          </CardHeader>
          <CardContent className="grid lg:grid-cols-2 gap-8 p-8">
            {/* Camera View */}
            <div className="relative aspect-video rounded-lg overflow-hidden bg-slate-900 border-4 border-slate-200">
              <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
              {!isCameraReady && <div className="absolute inset-0 flex items-center justify-center text-white">Starting Camera...</div>}
              <AnimatePresence>
                {isProcessing && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/50 flex items-center justify-center"
                  >
                    <div className="text-white text-lg font-bold">Processing...</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Controls and Progress */}
            <div className="flex flex-col justify-between">
              <div>
                <div className="mb-4">
                  <p className="text-slate-600">Step {currentAngleIndex + 1} of {PHOTO_ANGLES.length}:</p>
                  <h3 className="text-2xl font-bold text-indigo-700">{currentAngle.label}</h3>
                  <p className="text-lg text-slate-700">{currentAngle.instruction}</p>
                </div>

                <div className="space-y-4 mb-6">
                  {PHOTO_ANGLES.map(angle => (
                    <div key={angle.id} className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${capturedPhotos[angle.id] ? 'bg-green-500' : 'border-2 border-slate-300'}`}>
                        {capturedPhotos[angle.id] && <CheckCircle className="w-4 h-4 text-white" />}
                      </div>
                      <span className={`flex-1 ${currentAngle.id === angle.id ? 'font-bold text-indigo-600' : 'text-slate-600'}`}>{angle.label}</span>
                      {capturedPhotos[angle.id] && (
                        <Button variant="ghost" size="sm" onClick={() => handleRetake(angle.id)} className="text-xs text-slate-500 hover:text-indigo-600">
                          <RotateCcw className="w-3 h-3 mr-1"/> Retake
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                <Progress value={progress} className="w-full" />
              </div>
              
              <div className="flex flex-col gap-3">
                 <Button
                  onClick={handleCapture}
                  disabled={!isCameraReady || isProcessing}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 shadow-lg text-lg py-6"
                >
                  <Camera className="w-5 h-5 mr-2" />
                  {isProcessing ? 'Processing...' : `Capture ${currentAngle.label}`}
                </Button>
                <Button variant="outline" onClick={() => onComplete(capturedPhotos)} disabled={Object.keys(capturedPhotos).length === 0}>
                  Finish with {Object.keys(capturedPhotos).length} photos
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        <canvas ref={canvasRef} className="hidden"></canvas>
      </motion.div>
    </motion.div>
  );
}
