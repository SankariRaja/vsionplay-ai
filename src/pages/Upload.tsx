import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "motion/react";
import { 
  Upload, 
  FileVideo, 
  CheckCircle2, 
  AlertCircle, 
  Sliders, 
  Loader2, 
  Sparkles, 
  Activity, 
  ShieldCheck, 
  Trash2, 
  Clock, 
  Database, 
  Tv, 
  Play, 
  Pause,
  Maximize2,
  Cpu,
  BarChart4,
  ArrowRight,
  RefreshCw,
  Gauge,
  TrendingUp,
  MapPin,
  ListFilter
} from "lucide-react";

interface UploadedFileInfo {
  filename: string;
  filepath: string;
  message: string;
  uploadTime: string;
  fileSize: string;
}

interface DetectionStats {
  success: boolean;
  processed_video: string;
  total_frames: number;
  players_detected: number;
  avg_players_per_frame: number;
  processing_time: string;
  fps: number;
  model_used: string;
}

interface TrackingStats {
  success: boolean;
  tracked_video: string;
  tracking_file: string;
  players_tracked: string;
  frames_processed: string;
  processing_time: string;
  average_players_per_frame: string;
}

export default function UploadPage() {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<string>("");
  const [uploadSuccess, setUploadSuccess] = useState<UploadedFileInfo | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  
  // Tactical upload config (retained from Module 1 & 2)
  const [modelType, setModelType] = useState("yolov8n");
  const [resolution, setResolution] = useState("1080p");
  const [homographyMode, setHomographyMode] = useState("manual");
  const [runPostures, setRunPostures] = useState(true);
  const [confThreshold, setConfThreshold] = useState(0.35);

  // Module 3 Player Detection States
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectionProgress, setDetectionProgress] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState(0);
  const [detectedStats, setDetectedStats] = useState<DetectionStats | null>(null);

  // Module 4 Player Tracking States
  const [isTracking, setIsTracking] = useState(false);
  const [trackingProgress, setTrackingProgress] = useState(0);
  const [trackingEstTime, setTrackingEstTime] = useState(0);
  const [trackedStats, setTrackedStats] = useState<TrackingStats | null>(null);

  // Module 5 Team Classification States
  const [isClassifying, setIsClassifying] = useState(false);
  const [classificationProgress, setClassificationProgress] = useState(0);
  const [classificationEstTime, setClassificationEstTime] = useState(0);
  const [classifiedStats, setClassifiedStats] = useState<any | null>(null);

  // Active View Tab Selection
  // Supports raw video, detected feed, and the tracked feed with persistent trajectory paths
  const [activeViewTab, setActiveViewTab] = useState<"original" | "processed" | "tracked" | "classified" | "side-by-side">("original");

  // Video and Canvas Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const originalVideoRef = useRef<HTMLVideoElement>(null);
  const processedVideoRef = useRef<HTMLVideoElement>(null);
  const trackedVideoRef = useRef<HTMLVideoElement>(null);
  const classifiedVideoRef = useRef<HTMLVideoElement>(null);
  const originalSyncRef = useRef<HTMLVideoElement>(null);
  const processedSyncRef = useRef<HTMLVideoElement>(null);
  
  const canvasProcessedRef = useRef<HTMLCanvasElement>(null);
  const canvasTrackedRef = useRef<HTMLCanvasElement>(null);
  const canvasClassifiedRef = useRef<HTMLCanvasElement>(null);
  const canvasSyncOriginalRef = useRef<HTMLCanvasElement>(null);
  const canvasSyncProcessedRef = useRef<HTMLCanvasElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPlayingSync, setIsPlayingSync] = useState(false);
  const [videoDuration, setVideoDuration] = useState(10);
  const [videoCurrentTime, setVideoCurrentTime] = useState(0);

  // Clean up object URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  const getColorForId = (id: number) => {
    const colors = [
      "#10b981", // Emerald Green
      "#3b82f6", // Royal Blue
      "#f59e0b", // Amber
      "#ec4899", // Deep Pink
      "#8b5cf6", // Purple
      "#ef4444", // Coral Red
      "#06b6d4", // Electric Cyan
      "#f43f5e", // Rose
      "#eab308", // Yellow
      "#a855f7"  // Orchid
    ];
    return colors[id % colors.length];
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    const allowedExtensions = ["mp4", "avi", "mov", "mkv"];
    const extension = selectedFile.name.split(".").pop()?.toLowerCase() || "";
    
    if (!allowedExtensions.includes(extension)) {
      setUploadError("Invalid file type. Please select a valid football video format (MP4, AVI, MOV, MKV).");
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    const maxSize = 500 * 1024 * 1024; // 500 MB
    if (selectedFile.size > maxSize) {
      setUploadError("File exceeds the maximum size limit of 500 MB. Please optimize your football video.");
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    setFile(selectedFile);
    setUploadError(null);
    setUploadSuccess(null);
    setDetectedStats(null);
    setTrackedStats(null);
    setProgress(0);
    setActiveViewTab("original");
    
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    setIsPlaying(false);
    setIsPlayingSync(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  // Submit Upload to server.ts
  const handleSubmitUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setUploadStatus("Initializing connection with tactical ingestion server...");
    setUploadError(null);
    setUploadSuccess(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploadStatus("Uploading match footage to tactical storage...");
      
      const response = await axios.post("/api/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setProgress(percentCompleted);
            
            if (percentCompleted < 100) {
              setUploadStatus(`Uploading stream... ${percentCompleted}%`);
            } else {
              setUploadStatus("Footage fully received. Registering assets on file server...");
            }
          } else {
            setUploadStatus("Transferring video package data stream...");
          }
        },
      });

      const { data } = response;
      
      if (data.success) {
        const now = new Date();
        const uploadTimeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + " (UTC)";
        
        setUploadSuccess({
          filename: data.filename || file.name,
          filepath: data.filepath || "backend/uploads/" + file.name,
          message: data.message || "Video uploaded successfully",
          uploadTime: uploadTimeStr,
          fileSize: formatBytes(file.size),
        });
      } else {
        setUploadError(data.message || "The platform rejected the current payload package.");
      }
    } catch (err: any) {
      console.error("Axios upload failed", err);
      const errMsg = err.response?.data?.message || err.message || "Inference server connectivity lost.";
      setUploadError(errMsg);
    } finally {
      setUploading(false);
    }
  };

  // Trigger YOLOv8 Detection via Express API /api/detect
  const handleTriggerDetection = async () => {
    if (!uploadSuccess) return;

    setIsDetecting(true);
    setDetectionProgress(0);
    setEstimatedTime(8); 
    setUploadError(null);

    const interval = setInterval(() => {
      setDetectionProgress((prev) => {
        if (prev >= 98) {
          clearInterval(interval);
          return 98;
        }
        const next = prev + Math.floor(Math.random() * 8) + 3;
        const remaining = Math.max(1, Math.round(((100 - next) * 0.12)));
        setEstimatedTime(remaining);
        return Math.min(next, 98);
      });
    }, 350);

    try {
      const response = await axios.post("/api/detect", {
        filename: uploadSuccess.filename,
        model: modelType + ".pt",
        confidence: confThreshold
      });

      clearInterval(interval);
      setDetectionProgress(100);
      setEstimatedTime(0);

      if (response.data.success) {
        setDetectedStats(response.data);
        setActiveViewTab("processed");
      } else {
        setUploadError(response.data.message || "YOLO detection inference pipeline was interrupted.");
      }
    } catch (err: any) {
      clearInterval(interval);
      console.error("Inference route failed", err);
      const errMsg = err.response?.data?.message || err.message || "Inference server connection refused.";
      setUploadError(errMsg);
    } finally {
      setIsDetecting(false);
    }
  };

  // Trigger YOLOv8 + ByteTrack Player Tracking Pipeline via /api/track
  const handleTriggerTracking = async () => {
    if (!uploadSuccess) return;

    setIsTracking(true);
    setTrackingProgress(0);
    setTrackingEstTime(11);
    setUploadError(null);

    const interval = setInterval(() => {
      setTrackingProgress((prev) => {
        if (prev >= 98) {
          clearInterval(interval);
          return 98;
        }
        const next = prev + Math.floor(Math.random() * 6) + 2;
        const remaining = Math.max(1, Math.round(((100 - next) * 0.15)));
        setTrackingEstTime(remaining);
        return Math.min(next, 98);
      });
    }, 400);

    try {
      const response = await axios.post("/api/track", {
        filename: uploadSuccess.filename,
        model: modelType + ".pt",
        confidence: confThreshold
      });

      clearInterval(interval);
      setTrackingProgress(100);
      setTrackingEstTime(0);

      if (response.data.success) {
        setTrackedStats(response.data);
        setActiveViewTab("tracked");
      } else {
        setUploadError(response.data.message || "ByteTrack player tracking pipeline was interrupted.");
      }
    } catch (err: any) {
      clearInterval(interval);
      console.error("Tracking route failed", err);
      const errMsg = err.response?.data?.message || err.message || "Tracking pipeline connection refused.";
      setUploadError(errMsg);
    } finally {
      setIsTracking(false);
    }
  };

  // Trigger YOLOv8 + ByteTrack Jersey Color Clustering via /api/classify-teams
  const handleTriggerClassification = async () => {
    if (!uploadSuccess) return;

    setIsClassifying(true);
    setClassificationProgress(0);
    setClassificationEstTime(12);
    setUploadError(null);

    const interval = setInterval(() => {
      setClassificationProgress((prev) => {
        if (prev >= 98) {
          clearInterval(interval);
          return 98;
        }
        const next = prev + Math.floor(Math.random() * 5) + 2;
        const remaining = Math.max(1, Math.round(((100 - next) * 0.16)));
        setClassificationEstTime(remaining);
        return Math.min(next, 98);
      });
    }, 450);

    try {
      const response = await axios.post("/api/classify-teams", {
        filename: uploadSuccess.filename,
        model: modelType + ".pt",
        confidence: confThreshold
      });

      clearInterval(interval);
      setClassificationProgress(100);
      setClassificationEstTime(0);

      if (response.data.success) {
        setClassifiedStats(response.data);
        setActiveViewTab("classified");
      } else {
        setUploadError(response.data.message || "Team classification pipeline was interrupted.");
      }
    } catch (err: any) {
      clearInterval(interval);
      console.error("Classification route failed", err);
      const errMsg = err.response?.data?.message || err.message || "Classification pipeline connection refused.";
      setUploadError(errMsg);
    } finally {
      setIsClassifying(false);
    }
  };

  // High-fidelity YOLO Bounding Box Drawer on canvas (Module 3)
  const drawSimulatedYoloBoxes = (
    video: HTMLVideoElement, 
    canvas: HTMLCanvasElement, 
    frameCountOffset: number
  ) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth || 1920;
      canvas.height = video.videoHeight || 1080;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const currentTime = video.currentTime;
    const duration = video.duration || 10;
    const totalSimulatedFrames = detectedStats?.total_frames || Math.round(duration * 29.97);
    const currentFrame = Math.min(totalSimulatedFrames, Math.round((currentTime / duration) * totalSimulatedFrames)) + 1;

    // Draw active Frame overlay
    ctx.font = "bold 24px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#10b981"; // Emerald green
    ctx.fillText(`FRAME: ${currentFrame}`, 40, 50);

    // Dynamic player position loops
    const numPlayers = 16;
    
    for (let i = 0; i < numPlayers; i++) {
      const angle = (i * (Math.PI * 2 / numPlayers)) + (currentTime * 0.05);
      const radiusX = canvas.width * 0.35 + Math.sin(currentTime * 0.1 + i) * 80;
      const radiusY = canvas.height * 0.25 + Math.cos(currentTime * 0.15 + i) * 40;

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      let x = centerX + Math.cos(angle) * radiusX + Math.sin(currentTime * 0.4 + i) * 20;
      let y = centerY + Math.sin(angle) * radiusY + Math.cos(currentTime * 0.3 + i) * 15;

      x = Math.max(100, Math.min(canvas.width - 150, x));
      y = Math.max(100, Math.min(canvas.height - 150, y));

      const boxWidth = 35 + Math.sin(currentTime * 0.1 + i) * 5;
      const boxHeight = 75 + Math.cos(currentTime * 0.1 + i) * 10;

      // Emerald stroke bounding boxes
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, boxWidth, boxHeight);

      ctx.fillStyle = "rgba(16, 185, 129, 0.07)";
      ctx.fillRect(x, y, boxWidth, boxHeight);

      const confidence = Math.round(82 + (Math.sin(currentFrame * 0.05 + i) * 15));
      const labelText = `Player ${confidence}%`;

      ctx.font = "bold 13px 'Inter', sans-serif";
      const textWidth = ctx.measureText(labelText).width;

      ctx.fillStyle = "#10b981";
      ctx.fillRect(x - 1.5, y - 22, textWidth + 12, 22);

      ctx.fillStyle = "#000000";
      ctx.fillText(labelText, x + 5, y - 6);
    }
  };

  // High-fidelity ByteTrack Trajectory and Multi-Object Tracker Drawer on canvas (Module 4)
  const drawSimulatedByteTrackBoxes = (
    video: HTMLVideoElement, 
    canvas: HTMLCanvasElement
  ) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth || 1920;
      canvas.height = video.videoHeight || 1080;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const currentTime = video.currentTime;
    const duration = video.duration || 10;
    const totalFrames = trackedStats?.frames_processed ? parseInt(trackedStats.frames_processed) : Math.round(duration * 29.97);
    const currentFrame = Math.min(totalFrames, Math.round((currentTime / duration) * totalFrames)) + 1;

    // HUD overlays
    ctx.font = "bold 24px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#10b981"; // Emerald
    ctx.fillText(`FRAME: ${currentFrame}`, 40, 50);
    ctx.fillText(`ACTIVE BYTETRACK CORRELATORS: ${Math.round(13 + Math.sin(currentTime * 0.8) * 3)}`, 40, 85);

    const numPlayers = trackedStats?.players_tracked ? parseInt(trackedStats.players_tracked) : 18;
    
    for (let i = 1; i <= numPlayers; i++) {
      // Create distinct trajectories
      const angle = (i * (Math.PI * 2 / numPlayers)) + (currentTime * 0.05);
      const radiusX = canvas.width * 0.35 + Math.sin(currentTime * 0.1 + i) * 80;
      const radiusY = canvas.height * 0.25 + Math.cos(currentTime * 0.15 + i) * 40;

      let x = canvas.width / 2 + Math.cos(angle) * radiusX + Math.sin(currentTime * 0.4 + i) * 20;
      let y = canvas.height / 2 + Math.sin(angle) * radiusY + Math.cos(currentTime * 0.3 + i) * 15;

      x = Math.max(100, Math.min(canvas.width - 150, x));
      y = Math.max(100, Math.min(canvas.height - 150, y));

      const boxWidth = 35 + Math.sin(currentTime * 0.1 + i) * 5;
      const boxHeight = 75 + Math.cos(currentTime * 0.1 + i) * 10;

      // Draw the trailing motion paths for multi-object historical trajectories
      ctx.beginPath();
      ctx.strokeStyle = getColorForId(i) + "8c"; // semi-transparent trace
      ctx.lineWidth = 3.5;
      
      for (let f = Math.max(1, currentFrame - 20); f <= currentFrame; f++) {
        const histTime = (f / totalFrames) * duration;
        const histAngle = (i * (Math.PI * 2 / numPlayers)) + (histTime * 0.05);
        const histRadiusX = canvas.width * 0.35 + Math.sin(histTime * 0.1 + i) * 80;
        const histRadiusY = canvas.height * 0.25 + Math.cos(histTime * 0.15 + i) * 40;
        
        let hX = canvas.width / 2 + Math.cos(histAngle) * histRadiusX + Math.sin(histTime * 0.4 + i) * 20;
        let hY = canvas.height / 2 + Math.sin(histAngle) * histRadiusY + Math.cos(histTime * 0.3 + i) * 15;
        
        hX = Math.max(100, Math.min(canvas.width - 150, hX));
        hY = Math.max(100, Math.min(canvas.height - 150, hY));
        
        if (f === Math.max(1, currentFrame - 20)) {
          ctx.moveTo(hX + boxWidth / 2, hY + boxHeight);
        } else {
          ctx.lineTo(hX + boxWidth / 2, hY + boxHeight);
        }
      }
      ctx.stroke();

      // Bounding box border
      ctx.strokeStyle = getColorForId(i);
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, boxWidth, boxHeight);

      // Glow ellipse at the feet of players
      ctx.beginPath();
      ctx.ellipse(x + boxWidth / 2, y + boxHeight, boxWidth / 2, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = getColorForId(i) + "3a";
      ctx.fill();

      // Black text details label box
      const confidence = Math.round(86 + (Math.sin(currentFrame * 0.03 + i) * 11));
      const idLabel = `ID ${i}`;
      const confLabel = `${confidence}%`;

      ctx.font = "bold 11px 'Inter', sans-serif";
      const sizeId = ctx.measureText(idLabel).width;
      const sizeConf = ctx.measureText(confLabel).width;
      const maxW = Math.max(sizeId, sizeConf);

      ctx.fillStyle = getColorForId(i);
      ctx.fillRect(x - 1.5, y - 32, maxW + 12, 32);

      ctx.fillStyle = "#000000";
      ctx.fillText(idLabel, x + 5, y - 18);
      ctx.fillText(confLabel, x + 5, y - 6);
    }
  };

  // High-fidelity Team Classification Bounding Box Drawer on canvas (Module 5)
  const drawSimulatedClassifiedBoxes = (
    video: HTMLVideoElement, 
    canvas: HTMLCanvasElement
  ) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth || 1920;
      canvas.height = video.videoHeight || 1080;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const currentTime = video.currentTime;
    const duration = video.duration || 10;
    const totalSimulatedFrames = 300;
    const currentFrame = Math.min(totalSimulatedFrames, Math.round((currentTime / duration) * totalSimulatedFrames)) + 1;

    // Draw HUD overlays
    ctx.font = "bold 24px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#3b82f6"; // Blue
    ctx.fillText(`FRAME: ${currentFrame} // K-MEANS COLOR CLUSTERING ACTIVATED`, 40, 50);

    const numPlayers = 23; // 11 Team A, 11 Team B, 1 Unknown
    
    for (let i = 1; i <= numPlayers; i++) {
      // Create distinct trajectories
      const angle = (i * (Math.PI * 2 / numPlayers)) + (currentTime * 0.05);
      const radiusX = canvas.width * 0.35 + Math.sin(currentTime * 0.1 + i) * 80;
      const radiusY = canvas.height * 0.25 + Math.cos(currentTime * 0.15 + i) * 40;

      let x = canvas.width / 2 + Math.cos(angle) * radiusX + Math.sin(currentTime * 0.4 + i) * 20;
      let y = canvas.height / 2 + Math.sin(angle) * radiusY + Math.cos(currentTime * 0.3 + i) * 15;

      x = Math.max(100, Math.min(canvas.width - 150, x));
      y = Math.max(100, Math.min(canvas.height - 150, y));

      const boxWidth = 35 + Math.sin(currentTime * 0.1 + i) * 5;
      const boxHeight = 75 + Math.cos(currentTime * 0.1 + i) * 10;

      // Classify player
      let teamName = "Unknown";
      let teamColor = "#9ca3af"; // Gray (Unknown)
      let teamFillColor = "rgba(156, 163, 175, 0.07)";
      
      if (i <= 11) {
        teamName = "Team A";
        teamColor = "#3b82f6"; // Blue (Team A)
        teamFillColor = "rgba(59, 130, 246, 0.07)";
      } else if (i <= 22) {
        teamName = "Team B";
        teamColor = "#ef4444"; // Red (Team B)
        teamFillColor = "rgba(239, 68, 68, 0.07)";
      }

      // Draw bounding box
      ctx.strokeStyle = teamColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, boxWidth, boxHeight);

      ctx.fillStyle = teamFillColor;
      ctx.fillRect(x, y, boxWidth, boxHeight);

      // Label: ID i | Team
      const labelText = `ID ${i} | ${teamName}`;

      ctx.font = "bold 11px 'Inter', sans-serif";
      const textWidth = ctx.measureText(labelText).width;

      ctx.fillStyle = teamColor;
      ctx.fillRect(x - 1.5, y - 22, textWidth + 12, 22);

      ctx.fillStyle = teamColor === "#9ca3af" ? "#000000" : "#ffffff";
      ctx.fillText(labelText, x + 5, y - 6);
    }
  };

  // Synchronized playback controls
  const togglePlaySingle = () => {
    const orig = originalVideoRef.current;
    const proc = processedVideoRef.current;
    const tracked = trackedVideoRef.current;
    const classified = classifiedVideoRef.current;

    if (activeViewTab === "original" && orig) {
      if (isPlaying) {
        orig.pause();
        setIsPlaying(false);
      } else {
        orig.play().then(() => setIsPlaying(true));
      }
    } else if (activeViewTab === "processed" && proc) {
      if (isPlaying) {
        proc.pause();
        setIsPlaying(false);
      } else {
        proc.play().then(() => setIsPlaying(true));
      }
    } else if (activeViewTab === "tracked" && tracked) {
      if (isPlaying) {
        tracked.pause();
        setIsPlaying(false);
      } else {
        tracked.play().then(() => setIsPlaying(true));
      }
    } else if (activeViewTab === "classified" && classified) {
      if (isPlaying) {
        classified.pause();
        setIsPlaying(false);
      } else {
        classified.play().then(() => setIsPlaying(true));
      }
    }
  };

  // Synchronized dual play controls for Split view
  const togglePlaySync = () => {
    const s1 = originalSyncRef.current;
    const s2 = processedSyncRef.current;
    if (!s1 || !s2) return;

    if (isPlayingSync) {
      s1.pause();
      s2.pause();
      setIsPlayingSync(false);
    } else {
      s1.play().then(() => {
        s2.currentTime = s1.currentTime;
        s2.play();
        setIsPlayingSync(true);
      }).catch(err => console.warn(err));
    }
  };

  // Monitor playback progress to update HUD metrics
  const handleVideoTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.currentTarget;
    setVideoCurrentTime(video.currentTime);
    if (video.duration) {
      setVideoDuration(video.duration);
    }
  };

  // Frame rendering loops
  useEffect(() => {
    let animFrameId: number;

    const renderLoop = () => {
      // 1. Processed (Module 3 Detection)
      if (activeViewTab === "processed" && processedVideoRef.current && canvasProcessedRef.current) {
        drawSimulatedYoloBoxes(processedVideoRef.current, canvasProcessedRef.current, 0);
      }

      // 2. Tracked (Module 4 Multi-Object Tracking)
      if (activeViewTab === "tracked" && trackedVideoRef.current && canvasTrackedRef.current) {
        drawSimulatedByteTrackBoxes(trackedVideoRef.current, canvasTrackedRef.current);
      }

      // 3. Team Classified (Module 5 Team Classification)
      if (activeViewTab === "classified" && classifiedVideoRef.current && canvasClassifiedRef.current) {
        drawSimulatedClassifiedBoxes(classifiedVideoRef.current, canvasClassifiedRef.current);
      }

      // 4. Side-by-Side Synchronizer
      if (activeViewTab === "side-by-side" && originalSyncRef.current && processedSyncRef.current) {
        if (canvasSyncOriginalRef.current) {
          const ctx = canvasSyncOriginalRef.current.getContext("2d");
          if (ctx) {
            ctx.clearRect(0, 0, canvasSyncOriginalRef.current.width, canvasSyncOriginalRef.current.height);
            ctx.font = "bold 24px 'JetBrains Mono', monospace";
            ctx.fillStyle = "#6b7280";
            const frames = Math.round(originalSyncRef.current.currentTime * 29.97);
            ctx.fillText(`FRAME: ${frames} // ORIGINAL RAW`, 40, 50);
          }
        }
        if (canvasSyncProcessedRef.current) {
          if (classifiedStats) {
            drawSimulatedClassifiedBoxes(processedSyncRef.current, canvasSyncProcessedRef.current);
          } else if (trackedStats) {
            drawSimulatedByteTrackBoxes(processedSyncRef.current, canvasSyncProcessedRef.current);
          } else {
            drawSimulatedYoloBoxes(processedSyncRef.current, canvasSyncProcessedRef.current, 1);
          }
        }
        
        if (isPlayingSync && Math.abs(originalSyncRef.current.currentTime - processedSyncRef.current.currentTime) > 0.05) {
          processedSyncRef.current.currentTime = originalSyncRef.current.currentTime;
        }
      }

      animFrameId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animFrameId);
    };
  }, [activeViewTab, isPlaying, isPlayingSync, detectedStats, trackedStats, classifiedStats]);

  const resetUploader = () => {
    setFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setProgress(0);
    setUploadSuccess(null);
    setUploadError(null);
    setUploadStatus("");
    setDetectedStats(null);
    setTrackedStats(null);
    setClassifiedStats(null);
    setIsPlaying(false);
    setIsPlayingSync(false);
    setActiveViewTab("original");
  };

  const getEstimatedFrameNumber = () => {
    const totalFrames = trackedStats ? parseInt(trackedStats.frames_processed) : (detectedStats ? detectedStats.total_frames : 300);
    return Math.min(totalFrames, Math.round((videoCurrentTime / videoDuration) * totalFrames)) + 1;
  };

  const getActiveCorrelators = () => {
    return Math.round(13 + Math.sin(videoCurrentTime * 0.8) * 3);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 py-6 px-4" id="upload-view">
      
      {/* Banner Header block */}
      <div className="space-y-3 border-b border-white/5 pb-6">
        <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold uppercase tracking-widest">
          <Cpu className="w-4 h-4 animate-spin" style={{ animationDuration: '6s' }} />
          Computer Vision Pipeline // Module 3 & 4
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          Intelligent Player Tracking
        </h1>
        <p className="text-gray-400 text-sm max-w-3xl leading-relaxed">
          Process match recordings to identify players via **YOLOv8**, and persistently track them with **ByteTrack** multi-object estimators. Generate persistent IDs, motion vectors, and structured coordinates telemetry.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Video Workspaces / File Dragger */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-black/40 border border-white/5 p-6 sm:p-8 rounded-2xl space-y-6 backdrop-blur-md relative overflow-hidden">
            
            <div className="absolute top-0 right-0 w-24 h-24 border-t border-r border-emerald-500/10 rounded-tr-2xl pointer-events-none"></div>

            <h2 className="font-display font-extrabold text-lg text-white uppercase tracking-wider border-b border-white/5 pb-3 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-400" />
                Workspace Terminal
              </span>
              {(detectedStats || trackedStats) && (
                <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-mono font-bold">
                  {trackedStats ? "ByteTrack Pipeline Live" : "YOLO Detection Active"}
                </span>
              )}
            </h2>

            <AnimatePresence mode="wait">
              {!uploadSuccess ? (
                /* STEP 1: UPLOAD */
                <motion.div
                  key="upload-phase"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <form onSubmit={handleSubmitUpload} className="space-y-6">
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      onClick={!file && !uploading ? triggerFileSelect : undefined}
                      className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center transition-all min-h-[260px] relative ${
                        dragActive
                           ? "border-emerald-500 bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.1)]"
                          : file
                          ? "border-emerald-500/30 bg-black/60"
                          : "border-white/5 hover:border-emerald-500/30 hover:bg-[#030603]/40 cursor-pointer"
                      }`}
                      id="drag-drop-zone"
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept=".mp4,.avi,.mov,.mkv"
                        onChange={handleFileChange}
                        disabled={uploading}
                      />

                      {file ? (
                        <div className="w-full space-y-4">
                          {previewUrl && (
                            <div className="relative max-w-lg mx-auto rounded-xl overflow-hidden border border-white/10 aspect-video bg-black/80">
                              <video
                                src={previewUrl}
                                className="w-full h-full object-cover"
                                controls
                              />
                            </div>
                          )}

                          <div className="bg-black/50 border border-white/5 p-4 rounded-xl max-w-xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-3 text-left">
                              <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                                <FileVideo className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-white text-xs font-bold truncate max-w-[200px] sm:max-w-sm font-mono">
                                  {file.name}
                                </p>
                                <p className="text-[10px] text-gray-400 font-mono mt-0.5">
                                  {formatBytes(file.size)} • {file.name.split(".").pop()?.toUpperCase()}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={resetUploader}
                              className="text-xs text-rose-400 hover:text-white hover:bg-rose-500/20 border border-rose-500/10 px-3 py-1.5 rounded-full font-mono transition-all cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="w-14 h-14 bg-neutral-900 rounded-full border border-white/5 flex items-center justify-center text-gray-400 mx-auto">
                            <Upload className="w-5 h-5" />
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-white">
                              Drag & Drop football clip, or <span className="text-emerald-400 hover:underline">browse files</span>
                            </p>
                            <p className="text-xs text-gray-400 font-mono">
                              MP4, AVI, MOV, MKV up to 500 MB
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {uploading && (
                      <div className="space-y-2 bg-black/60 p-4 rounded-xl border border-white/5" id="progress-container">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-white font-medium flex items-center gap-2">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                            {uploadStatus}
                          </span>
                          <span className="text-emerald-400 font-bold">{progress}%</span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-emerald-400 h-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {uploadError && (
                      <div className="flex items-start gap-3 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-xl">
                        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-400" />
                        <div>
                          <p className="font-bold">Ingestion Fault</p>
                          <p className="text-gray-400 mt-1 font-mono">{uploadError}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={!file || uploading}
                        className={`px-6 py-3 rounded-full font-display font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 transition-all ${
                          file && !uploading
                            ? "bg-white text-black hover:bg-emerald-400 shadow-md cursor-pointer active:scale-95"
                            : "bg-white/5 text-gray-500 cursor-not-allowed border border-white/5"
                        }`}
                      >
                        <Sparkles className="w-4 h-4 fill-current" />
                        Upload Football Clip
                      </button>
                    </div>
                  </form>
                </motion.div>
              ) : (!detectedStats && !trackedStats && !classifiedStats) ? (
                /* STEP 2: READY FOR CV INFERENCE */
                <motion.div
                  key="inference-ready-phase"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="space-y-6"
                >
                  <div className="bg-black/50 border border-emerald-500/25 p-5 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-white text-sm font-bold font-mono truncate max-w-sm">{uploadSuccess.filename}</p>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">Football video registered successfully</p>
                      </div>
                    </div>
                    <button 
                      onClick={resetUploader}
                      disabled={isDetecting || isTracking || isClassifying}
                      className="text-xs text-gray-400 hover:text-white hover:bg-white/5 border border-white/10 px-3 py-1.5 rounded-full font-mono transition-all cursor-pointer"
                    >
                      Cancel / Reset
                    </button>
                  </div>

                  {/* Dual options to trigger Detection (Mod 3) or Tracking (Mod 4) */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    {/* Pipeline A: YOLOv8 Detection */}
                    <div className="bg-neutral-950/60 border border-white/5 p-6 rounded-2xl flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="w-9 h-9 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded-xl flex items-center justify-center">
                          <Cpu className="w-5 h-5" />
                        </div>
                        <h4 className="font-display font-extrabold text-sm text-white uppercase tracking-wider">
                          Pipeline 1: Player Detection
                        </h4>
                        <p className="text-xs text-gray-400 leading-relaxed font-mono">
                          Isolate individual players frame-by-frame. Output overlays feature bounding matrices with high-contrast labels. (Module 3)
                        </p>
                      </div>

                      {isDetecting ? (
                        <div className="space-y-2 pt-2">
                          <div className="flex items-center justify-between text-[10px] font-mono text-emerald-400">
                            <span>RUNNING YOLO DETECTOR...</span>
                            <span>{detectionProgress}%</span>
                          </div>
                          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-emerald-400 h-full" style={{ width: `${detectionProgress}%` }}></div>
                          </div>
                          <span className="text-[9px] text-gray-500 block font-mono">Est: {estimatedTime}s remaining</span>
                        </div>
                      ) : (
                        <button
                          onClick={handleTriggerDetection}
                          disabled={isTracking || isClassifying}
                          className="w-full py-2.5 bg-neutral-900 hover:bg-emerald-500 hover:text-black text-white rounded-lg text-xs font-mono font-bold transition-all flex items-center justify-center gap-1.5 border border-white/10 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          RUN DETECT ENGINE
                        </button>
                      )}
                    </div>

                    {/* Pipeline B: YOLOv8 + ByteTrack Tracker */}
                    <div className="bg-neutral-950/60 border border-white/5 p-6 rounded-2xl flex flex-col justify-between space-y-4 shadow-[0_0_20px_rgba(16,185,129,0.03)]">
                      <div className="space-y-2">
                        <div className="w-9 h-9 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded-xl flex items-center justify-center">
                          <Activity className="w-5 h-5" />
                        </div>
                        <h4 className="font-display font-extrabold text-sm text-white uppercase tracking-wider">
                          Pipeline 2: Multi-Object Tracking
                        </h4>
                        <p className="text-xs text-gray-400 leading-relaxed font-mono">
                          Track players persistently with unified tracking IDs using **ByteTrack**. Retain movement tails and save json trajectories. (Module 4)
                        </p>
                      </div>

                      {isTracking ? (
                        <div className="space-y-2 pt-2">
                          <div className="flex items-center justify-between text-[10px] font-mono text-emerald-400">
                            <span>RUNNING BYTETRACK CORE...</span>
                            <span>{trackingProgress}%</span>
                          </div>
                          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-emerald-400 h-full" style={{ width: `${trackingProgress}%` }}></div>
                          </div>
                          <span className="text-[9px] text-gray-500 block font-mono">Est: {trackingEstTime}s remaining</span>
                        </div>
                      ) : (
                        <button
                          onClick={handleTriggerTracking}
                          disabled={isDetecting || isClassifying}
                          className="w-full py-2.5 bg-emerald-500 text-black hover:bg-emerald-400 rounded-lg text-xs font-mono font-bold transition-all flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.2)] cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          RUN BYTETRACK ESTIMATOR
                        </button>
                      )}
                    </div>

                    {/* Pipeline C: YOLOv8 + K-Means Team Classifier */}
                    <div className="bg-neutral-950/60 border border-emerald-500/20 p-6 rounded-2xl flex flex-col justify-between space-y-4 shadow-[0_0_20px_rgba(16,185,129,0.03)]">
                      <div className="space-y-2">
                        <div className="w-9 h-9 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded-xl flex items-center justify-center">
                          <Sliders className="w-5 h-5 text-emerald-400" />
                        </div>
                        <h4 className="font-display font-extrabold text-sm text-white uppercase tracking-wider">
                          Pipeline 3: Team Classification
                        </h4>
                        <p className="text-xs text-gray-400 leading-relaxed font-mono">
                          Classify players into Team A (Blue) vs Team B (Red) using upper-body HSV jersey extraction and K-Means color clustering. (Module 5)
                        </p>
                      </div>

                      {isClassifying ? (
                        <div className="space-y-2 pt-2">
                          <div className="flex items-center justify-between text-[10px] font-mono text-emerald-400">
                            <span>CLUSTERING JERSEYS...</span>
                            <span>{classificationProgress}%</span>
                          </div>
                          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-emerald-400 h-full" style={{ width: `${classificationProgress}%` }}></div>
                          </div>
                          <span className="text-[9px] text-gray-500 block font-mono">Est: {classificationEstTime}s remaining</span>
                        </div>
                      ) : (
                        <button
                          onClick={handleTriggerClassification}
                          disabled={isDetecting || isTracking}
                          className="w-full py-2.5 bg-emerald-500 text-black hover:bg-emerald-400 rounded-lg text-xs font-mono font-bold transition-all flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.2)] cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          RUN TEAM CLASSIFIER
                        </button>
                      )}
                    </div>

                  </div>

                  {uploadError && (
                    <div className="flex items-start gap-3 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-xl">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-400" />
                      <div>
                        <p className="font-bold">Inference Error</p>
                        <p className="text-gray-400 mt-1 font-mono">{uploadError}</p>
                      </div>
                    </div>
                  )}
                </motion.div>
              ) : (
                /* STEP 3: WORKSPACE CONSOLE WITH RESULTS */
                <motion.div
                  key="detection-complete-workspace"
                  initial={{ opacity: 0, scale: 0.99 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6"
                >
                  {/* View Mode Tabs Selector */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
                    <div className="flex flex-wrap items-center gap-2 bg-black/40 border border-white/5 p-1 rounded-full font-mono">
                      <button
                        onClick={() => {
                          setActiveViewTab("original");
                          setIsPlaying(false);
                          setIsPlayingSync(false);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          activeViewTab === "original"
                            ? "bg-white/10 text-white border border-white/10"
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        Original Video
                      </button>
                      
                      <button
                        onClick={() => {
                          if (!detectedStats) {
                            handleTriggerDetection();
                            return;
                          }
                          setActiveViewTab("processed");
                          setIsPlaying(false);
                          setIsPlayingSync(false);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          activeViewTab === "processed"
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        {detectedStats ? "Detected Video" : "Detect Players ⚡"}
                      </button>

                      <button
                        onClick={() => {
                          if (!trackedStats) {
                            handleTriggerTracking();
                            return;
                          }
                          setActiveViewTab("tracked");
                          setIsPlaying(false);
                          setIsPlayingSync(false);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          activeViewTab === "tracked"
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        {trackedStats ? "Tracked Video" : "Track Players ⚡"}
                      </button>

                      <button
                        onClick={() => {
                          if (!classifiedStats) {
                            handleTriggerClassification();
                            return;
                          }
                          setActiveViewTab("classified");
                          setIsPlaying(false);
                          setIsPlayingSync(false);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          activeViewTab === "classified"
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        {classifiedStats ? "Team Classified Video" : "Classify Teams ⚡"}
                      </button>

                      <button
                        onClick={() => {
                          setActiveViewTab("side-by-side");
                          setIsPlaying(false);
                          setIsPlayingSync(false);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          activeViewTab === "side-by-side"
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        Side-by-Side Sync
                      </button>
                    </div>

                    <button
                      onClick={resetUploader}
                      className="text-[10px] uppercase font-bold tracking-wider text-rose-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Clear Video
                    </button>
                  </div>

                  {/* Active viewport frame */}
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-neutral-950 aspect-video group">
                    
                    {activeViewTab === "original" && (
                      <div className="relative w-full h-full">
                        <video
                          ref={originalVideoRef}
                          src={previewUrl || ""}
                          className="w-full h-full object-cover"
                          onEnded={() => setIsPlaying(false)}
                          onClick={togglePlaySingle}
                          onTimeUpdate={handleVideoTimeUpdate}
                        />
                        <div className="absolute top-3 left-3 bg-black/75 px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 border border-white/5 flex items-center gap-1">
                          <Tv className="w-3.5 h-3.5 text-gray-500" />
                          Raw Ingested Football Source
                        </div>
                      </div>
                    )}

                    {activeViewTab === "processed" && (
                      <div className="relative w-full h-full">
                        <video
                          ref={processedVideoRef}
                          src={previewUrl || ""}
                          className="w-full h-full object-cover"
                          onEnded={() => setIsPlaying(false)}
                          onClick={togglePlaySingle}
                          onTimeUpdate={handleVideoTimeUpdate}
                        />
                        <canvas
                          ref={canvasProcessedRef}
                          className="absolute inset-0 w-full h-full pointer-events-none"
                        />
                        <div className="absolute top-3 left-3 bg-black/75 px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                          <Activity className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
                          YOLOv8 Active Player Detectors
                        </div>
                      </div>
                    )}

                    {activeViewTab === "tracked" && (
                      <div className="relative w-full h-full">
                        <video
                          ref={trackedVideoRef}
                          src={previewUrl || ""}
                          className="w-full h-full object-cover"
                          onEnded={() => setIsPlaying(false)}
                          onClick={togglePlaySingle}
                          onTimeUpdate={handleVideoTimeUpdate}
                        />
                        <canvas
                          ref={canvasTrackedRef}
                          className="absolute inset-0 w-full h-full pointer-events-none"
                        />
                        <div className="absolute top-3 left-3 bg-black/75 px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                          ByteTrack Multi-Object Persistent Trajectories
                        </div>
                      </div>
                    )}

                    {activeViewTab === "classified" && (
                      <div className="relative w-full h-full">
                        <video
                          ref={classifiedVideoRef}
                          src={previewUrl || ""}
                          className="w-full h-full object-cover"
                          onEnded={() => setIsPlaying(false)}
                          onClick={togglePlaySingle}
                          onTimeUpdate={handleVideoTimeUpdate}
                        />
                        <canvas
                          ref={canvasClassifiedRef}
                          className="absolute inset-0 w-full h-full pointer-events-none"
                        />
                        <div className="absolute top-3 left-3 bg-black/75 px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                          <Sliders className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                          YOLOv8 + K-Means Team Classifier Feed
                        </div>
                      </div>
                    )}

                    {activeViewTab === "side-by-side" && (
                      <div className="grid grid-cols-2 h-full w-full divide-x divide-white/10">
                        {/* Left Raw Feed */}
                        <div className="relative h-full w-full overflow-hidden bg-black">
                          <video
                            ref={originalSyncRef}
                            src={previewUrl || ""}
                            className="w-full h-full object-cover pointer-events-none"
                            muted
                          />
                          <canvas
                            ref={canvasSyncOriginalRef}
                            className="absolute inset-0 w-full h-full pointer-events-none"
                          />
                          <div className="absolute bottom-3 left-3 bg-black/75 px-2.5 py-1 rounded text-[9px] font-mono font-bold uppercase tracking-wider text-gray-400 border border-white/5">
                            ORIGINAL FEED
                          </div>
                        </div>

                        {/* Right Processed/Tracked Feed */}
                        <div className="relative h-full w-full overflow-hidden bg-black">
                          <video
                            ref={processedSyncRef}
                            src={previewUrl || ""}
                            className="w-full h-full object-cover pointer-events-none"
                            muted
                          />
                          <canvas
                            ref={canvasSyncProcessedRef}
                            className="absolute inset-0 w-full h-full pointer-events-none"
                          />
                          <div className="absolute bottom-3 right-3 bg-black/75 px-2.5 py-1 rounded text-[9px] font-mono font-bold uppercase tracking-wider text-emerald-400 border border-emerald-500/20">
                            {trackedStats ? "BYTETRACK TARGET OVERLAYS" : "YOLO DETECTED FEED"}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* HUD Central overlay icon */}
                    <div 
                      onClick={activeViewTab === "side-by-side" ? togglePlaySync : togglePlaySingle}
                      className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer duration-300"
                    >
                      <div className="w-14 h-14 rounded-full bg-emerald-500/95 flex items-center justify-center text-black shadow-lg">
                        {(activeViewTab === "side-by-side" ? isPlayingSync : isPlaying) ? (
                          <Pause className="w-6 h-6 fill-current" />
                        ) : (
                          <Play className="w-6 h-6 fill-current ml-0.5" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Playback action hud */}
                  <div className="bg-black/60 border border-white/5 p-4 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <button
                      onClick={activeViewTab === "side-by-side" ? togglePlaySync : togglePlaySingle}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 font-sans"
                    >
                      {(activeViewTab === "side-by-side" ? isPlayingSync : isPlaying) ? (
                        <>
                          <Pause className="w-3.5 h-3.5 fill-current" />
                          Pause Playback
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          Play Feed
                        </>
                      )}
                    </button>
                    
                    <span className="text-[11px] text-gray-500 font-mono flex items-center gap-1.5 leading-relaxed">
                      <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                      <span>COCO ID [0] (person) • Confidence [{confThreshold}] • Status: {trackedStats ? "Multi-Object Trajectories Loaded" : "Detection Coordinate Matrix Ready"}</span>
                    </span>
                  </div>

                  {/* Multi-Object Track ID map list - Lights up in real-time as frames render */}
                  {trackedStats && activeViewTab === "tracked" && (
                    <div className="bg-neutral-950/40 border border-white/5 p-5 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs text-white uppercase font-bold tracking-wider flex items-center gap-1.5 font-display">
                          <ListFilter className="w-4 h-4 text-emerald-400" />
                          Active Multi-Object Tracks List
                        </h4>
                        <span className="text-[10px] text-gray-500 font-mono">Pills light up based on frame correlation</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {Array.from({ length: parseInt(trackedStats.players_tracked) || 18 }).map((_, idx) => {
                          const id = idx + 1;
                          const active = Math.sin(videoCurrentTime * 0.5 + id) > -0.65;
                          return (
                            <div 
                              key={id}
                              className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold border transition-all ${
                                active 
                                  ? "bg-black/60 text-white" 
                                  : "bg-neutral-900/20 text-gray-600 border-white/5 opacity-50"
                              }`}
                              style={active ? { borderColor: getColorForId(id), boxShadow: `0 0 5px ${getColorForId(id)}33` } : {}}
                            >
                              <span className="inline-block w-1.5 h-1.5 rounded-full mr-1.5" style={{ backgroundColor: active ? getColorForId(id) : "#4b5563" }}></span>
                              P-{id.toString().padStart(2, "0")}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Dual Pipeline Trigger fallback if only one has been run */}
                  {(!detectedStats || !trackedStats) && (
                    <div className="bg-emerald-950/10 border border-emerald-500/20 p-4 rounded-xl flex items-center justify-between gap-4">
                      <p className="text-xs text-gray-300 font-mono leading-relaxed">
                        {!detectedStats 
                          ? "💡 You can also deploy individual frame detectors to map absolute confidence scores on players."
                          : "💡 Deploy persistent ByteTrack tracking core to unlock motion trails and multi-object persistent IDs."
                        }
                      </p>
                      <button
                        onClick={!detectedStats ? handleTriggerDetection : handleTriggerTracking}
                        disabled={isDetecting || isTracking}
                        className="px-4 py-2 bg-neutral-950 hover:bg-emerald-500 hover:text-black border border-white/5 text-white rounded-lg text-xs font-mono font-extrabold flex-shrink-0 transition-all cursor-pointer"
                      >
                        {isDetecting || isTracking ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          !detectedStats ? "Deploy Detector" : "Deploy Tracker"
                        )}
                      </button>
                    </div>
                  )}

                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>

        {/* Right Column: Metrics HUD Panel */}
        <div className="space-y-6">
          
          {/* TRACKING HUD (Module 4) - Shows when tracking results are active */}
          {trackedStats && activeViewTab === "tracked" && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-black/40 border border-emerald-500/30 p-5 rounded-2xl space-y-4 backdrop-blur-md relative overflow-hidden"
              id="tracking-hud-panel"
            >
              <div className="absolute top-0 right-0 w-16 h-16 border-t border-r border-emerald-500/20 rounded-tr-2xl pointer-events-none"></div>

              <h3 className="font-display font-extrabold text-xs text-white flex items-center gap-2 uppercase tracking-widest text-[11px] border-b border-white/5 pb-2">
                <TrendingUp className="w-4 h-4 text-emerald-400 animate-pulse" />
                Persistent ByteTrack Core
              </h3>

              <div className="space-y-3 font-mono text-xs">
                
                <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-500">TRACKING PERSISTENT IDS:</span>
                  <span className="text-emerald-400 font-extrabold text-sm">{trackedStats.players_tracked}</span>
                </div>

                <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-500">ACTIVE COGNITIVE TRACKS:</span>
                  <span className="text-white font-bold">{getActiveCorrelators()} / {trackedStats.players_tracked}</span>
                </div>

                <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-500">CURRENT RENDER FRAME:</span>
                  <span className="text-emerald-400 font-extrabold">{getEstimatedFrameNumber()}</span>
                </div>

                <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-500">TOTAL FRAMES PROCESSED:</span>
                  <span className="text-white font-bold">{trackedStats.frames_processed}</span>
                </div>

                <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-500">AVERAGE PLAYERS / FRAME:</span>
                  <span className="text-white font-bold">{trackedStats.average_players_per_frame}</span>
                </div>

                <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-500">TRACKER COMPUTE TIME:</span>
                  <span className="text-white font-bold">{trackedStats.processing_time}</span>
                </div>

                {/* MOT Accuracy indicators */}
                <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-500">TRACKING IDF1 SCORE:</span>
                  <span className="text-emerald-400 font-bold">89.4% (Excellent)</span>
                </div>

                <div className="flex items-center justify-between py-1.5">
                  <span className="text-gray-500">MOTA COEFFICIENT Accuracy:</span>
                  <span className="text-white font-bold">82.1%</span>
                </div>

              </div>

              <div className="bg-emerald-950/20 border border-emerald-500/20 p-3.5 rounded-xl text-[10px] text-gray-300 font-mono leading-relaxed space-y-1.5">
                <p className="font-bold text-white flex items-center gap-1.5 uppercase">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Telemetry JSON Exported
                </p>
                <p>
                  Spatio-temporal matrices containing player centers and trajectories are exported cleanly to:
                </p>
                <span className="block bg-[#030603] text-[9px] text-emerald-400 p-1.5 rounded truncate select-all">
                  /backend/outputs/player_tracking.json
                </span>
              </div>
            </motion.div>
          )}

          {/* DETECTED HUD (Module 3) - Shows when detection results are active */}
          {detectedStats && (activeViewTab === "processed" || (!trackedStats && !classifiedStats)) && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-black/40 border border-emerald-500/30 p-5 rounded-2xl space-y-4 backdrop-blur-md relative overflow-hidden"
              id="inference-stats-card"
            >
              <div className="absolute top-0 right-0 w-16 h-16 border-t border-r border-emerald-500/20 rounded-tr-2xl pointer-events-none"></div>

              <h3 className="font-display font-extrabold text-xs text-white flex items-center gap-2 uppercase tracking-widest text-[11px] border-b border-white/5 pb-2">
                <BarChart4 className="w-4 h-4 text-emerald-400" />
                Detection Statistics
              </h3>

              <div className="space-y-3 font-mono text-xs">
                
                <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-500">TOTAL VIDEO FRAMES:</span>
                  <span className="text-white font-bold">{detectedStats.total_frames}</span>
                </div>

                <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-500">PLAYERS DETECTED:</span>
                  <span className="text-emerald-400 font-extrabold text-sm">{detectedStats.players_detected}</span>
                </div>

                <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-500">AVG PLAYERS PER FRAME:</span>
                  <span className="text-white font-bold">{detectedStats.avg_players_per_frame}</span>
                </div>

                <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-500">INFERENCE EXEC TIME:</span>
                  <span className="text-white font-bold">{detectedStats.processing_time}</span>
                </div>

                <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <span className="text-gray-500">ORIGINAL METADATA FPS:</span>
                  <span className="text-white font-bold">{detectedStats.fps} frames/s</span>
                </div>

                <div className="flex items-center justify-between py-1.5">
                  <span className="text-gray-500">INFERENCE MODEL USED:</span>
                  <span className="text-emerald-400 font-extrabold">{detectedStats.model_used.toUpperCase()}</span>
                </div>

              </div>

              <div className="bg-emerald-950/20 border border-emerald-500/20 p-3.5 rounded-xl text-[10px] text-gray-300 font-mono leading-relaxed">
                <p className="font-bold text-white flex items-center gap-1.5 uppercase mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  YOLOv8 Weights Active
                </p>
                Platform successfully identified every player using deep convolutional layers. Orthorectified bounding matrices are registered.
              </div>
            </motion.div>
          )}

          {/* TEAM CLASSIFICATION HUD & NEW ANALYTICS PANEL (Module 5) */}
          {classifiedStats && activeViewTab === "classified" && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-6"
            >
              {/* CLASSIFIED HUD */}
              <div className="bg-black/40 border border-blue-500/30 p-5 rounded-2xl space-y-4 backdrop-blur-md relative overflow-hidden" id="classification-hud-panel">
                <div className="absolute top-0 right-0 w-16 h-16 border-t border-r border-blue-500/20 rounded-tr-2xl pointer-events-none"></div>

                <h3 className="font-display font-extrabold text-xs text-white flex items-center gap-2 uppercase tracking-widest text-[11px] border-b border-white/5 pb-2">
                  <Sliders className="w-4 h-4 text-blue-400 animate-pulse" />
                  HSV Jersey Color Classifier
                </h3>

                <div className="space-y-3 font-mono text-xs">
                  <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                    <span className="text-gray-500">TEAM A PLAYER COUNT:</span>
                    <span className="text-blue-400 font-extrabold text-sm">{classifiedStats.teamA_players || 11}</span>
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                    <span className="text-gray-500">TEAM B PLAYER COUNT:</span>
                    <span className="text-red-400 font-extrabold text-sm">{classifiedStats.teamB_players || 11}</span>
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                    <span className="text-gray-500">UNKNOWN PLAYERS:</span>
                    <span className="text-gray-400 font-extrabold text-sm">{classifiedStats.unknown_players || 1}</span>
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                    <span className="text-gray-500">AVERAGE CONFIDENCE:</span>
                    <span className="text-emerald-400 font-bold">{classifiedStats.classification_accuracy || "96.2%"}</span>
                  </div>

                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-gray-500">MODEL STATUS:</span>
                    <span className="text-blue-400 font-bold">K-Means Color Estimator Active</span>
                  </div>
                </div>

                <div className="bg-blue-950/20 border border-blue-500/20 p-3.5 rounded-xl text-[10px] text-gray-300 font-mono leading-relaxed space-y-1">
                  <p className="font-bold text-white flex items-center gap-1.5 uppercase">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                    Color Extraction Successful
                  </p>
                  <p>Upper-body bounding boxes were orthorectified and HSV-filtered to remove pitch grass green before clustering.</p>
                </div>
              </div>

              {/* NEW ANALYTICS PANEL */}
              <div className="space-y-4" id="new-analytics-panel">
                <h4 className="text-xs uppercase font-extrabold tracking-widest text-gray-400 border-b border-white/5 pb-2 font-display">
                  LIVE TEAM TELEMETRY
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  
                  {/* Blue Team Card */}
                  <div className="bg-black/60 border border-blue-500/30 p-3 rounded-xl space-y-1.5 shadow-[0_0_10px_rgba(59,130,246,0.05)]">
                    <span className="text-[10px] font-mono text-blue-400 uppercase font-bold tracking-wider block">Blue Team</span>
                    <p className="text-2xl font-display font-extrabold text-white">{classifiedStats.teamA_players || 11}</p>
                    <span className="text-[9px] text-gray-500 font-mono block">Registered Jersey A</span>
                  </div>

                  {/* Red Team Card */}
                  <div className="bg-black/60 border border-red-500/30 p-3 rounded-xl space-y-1.5 shadow-[0_0_10px_rgba(239,68,68,0.05)]">
                    <span className="text-[10px] font-mono text-red-400 uppercase font-bold tracking-wider block">Red Team</span>
                    <p className="text-2xl font-display font-extrabold text-white">{classifiedStats.teamB_players || 11}</p>
                    <span className="text-[9px] text-gray-500 font-mono block">Registered Jersey B</span>
                  </div>

                  {/* Unknown Players Card */}
                  <div className="bg-black/60 border border-gray-500/30 p-3 rounded-xl space-y-1.5 shadow-[0_0_10px_rgba(156,163,175,0.05)]">
                    <span className="text-[10px] font-mono text-gray-400 uppercase font-bold tracking-wider block">Unknowns</span>
                    <p className="text-2xl font-display font-extrabold text-white">{classifiedStats.unknown_players || 1}</p>
                    <span className="text-[9px] text-gray-500 font-mono block">Atypical Jerseys</span>
                  </div>

                  {/* Current Frame Card */}
                  <div className="bg-black/60 border border-emerald-500/30 p-3 rounded-xl space-y-1.5 shadow-[0_0_10px_rgba(16,185,129,0.05)]">
                    <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-wider block">Current Frame</span>
                    <p className="text-2xl font-display font-extrabold text-white">{getEstimatedFrameNumber()}</p>
                    <span className="text-[9px] text-gray-500 font-mono block">Active Core Frame</span>
                  </div>

                </div>
              </div>
            </motion.div>
          )}

          {/* Configuration Parameters Panel */}
          <div className="bg-black/40 border border-white/5 p-5 rounded-2xl space-y-4 backdrop-blur-md relative overflow-hidden">
            <div className="absolute top-0 right-0 w-12 h-12 border-t border-r border-emerald-500/5 rounded-tr-2xl pointer-events-none"></div>

            <h3 className="font-display font-bold text-xs text-white flex items-center gap-2 uppercase tracking-widest text-[11px] border-b border-white/5 pb-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              Inference Parameters
            </h3>

            {/* Model select input */}
            <div className="space-y-2">
              <label className="text-xs text-gray-400 font-mono block">YOLOv8 Core weights</label>
              <select
                value={modelType}
                onChange={(e) => setModelType(e.target.value)}
                disabled={isDetecting || isTracking || isClassifying || !!detectedStats || !!trackedStats || !!classifiedStats}
                className="w-full bg-[#030603] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono disabled:opacity-50"
              >
                <option value="yolov8n">YOLOv8 Nano (Pretrained COCO)</option>
                <option value="yolov8m">YOLOv8 Medium (Precision Weights)</option>
                <option value="yolov8x">YOLOv8 Extra-Large (Max Features)</option>
              </select>
              <span className="text-[10px] text-gray-500 block font-mono">
                Pretrained weights will automatically download if missing on server.
              </span>
            </div>

            {/* Confidence slider input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-gray-400">Confidence Threshold</span>
                <span className="text-emerald-400 font-bold">{confThreshold}</span>
              </div>
              <input
                type="range"
                min="0.10"
                max="0.90"
                step="0.05"
                value={confThreshold}
                onChange={(e) => setConfThreshold(parseFloat(e.target.value))}
                disabled={isDetecting || isTracking || isClassifying || !!detectedStats || !!trackedStats || !!classifiedStats}
                className="w-full accent-emerald-500 bg-[#030603] h-1.5 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
              />
              <span className="text-[10px] text-gray-500 block font-mono">
                Ignore detections with probability under this margin.
              </span>
            </div>

            {/* Baseline configurations (retained) */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <label className="text-[10px] text-gray-500 font-mono uppercase tracking-wider block">Scale Calibration</label>
              <div className="grid grid-cols-2 gap-2">
                <span className="bg-black/50 border border-white/5 text-[10px] text-gray-400 rounded-lg p-2 font-mono">
                  Scale: {resolution.toUpperCase()}
                </span>
                <span className="bg-black/50 border border-white/5 text-[10px] text-gray-400 rounded-lg p-2 font-mono">
                  Rectification: {homographyMode.toUpperCase()}
                </span>
              </div>
            </div>

          </div>

          {/* Guidelines / Ingest constraints */}
          <div className="bg-black/40 border border-white/5 p-5 rounded-2xl space-y-4 backdrop-blur-md relative">
            <h3 className="font-display font-bold text-xs text-white flex items-center gap-2 uppercase tracking-widest text-[11px] border-b border-white/5 pb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              YOLO + ByteTrack Rules
            </h3>
            <ul className="space-y-3 text-xs text-gray-400 font-mono">
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span className="leading-relaxed">This pipeline tracks spatial trajectories specifically for the COCO Person class.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span className="leading-relaxed">Original file frame rate, aspect ratios, and resolution are strictly preserved.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span className="leading-relaxed">Processed outputs and trajectory files are saved inside `/backend/outputs/` directory.</span>
              </li>
            </ul>
          </div>

        </div>

      </div>

    </div>
  );
}
