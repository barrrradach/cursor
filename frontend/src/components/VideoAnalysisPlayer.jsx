import React, { useRef, useEffect, useState, useCallback } from 'react';
// import { Card, CardContent, CardHeader, CardTitle } from './ui/card'; // Removed
// import { Button } from './ui/button'; // Removed
// import { Badge } from './ui/badge'; // Removed
import { Play, Pause, RotateCcw, Eye, Activity, Camera } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext'; 
// import { Slider } from './ui/slider'; // Removed

const VideoAnalysisPlayer = ({ videoFile, onAnalysisUpdate, onAnalysisComplete, onAnalysisProgress }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const poseLandmarkerRef = useRef(null);
  const lastVideoTimestampMs = useRef(0); // New ref to store the last timestamp sent to MediaPipe
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [totalFrames, setTotalFrames] = useState(0); // Initialize totalFrames to 0
  const [videoDuration, setVideoDuration] = useState(0); // New state for video duration
  const [videoProgress, setVideoProgress] = useState(0); // New state for video progress
  const [isInitialized, setIsInitialized] = useState(false);
  const [useWebcam, setUseWebcam] = useState(false);
  const [analysisData, setAnalysisData] = useState({
    frameCount: 0,
    poses: [],
    metrics: { jointAngles: [] }
  });
  const [poseHistory, setPoseHistory] = useState([]); // To store pose landmarks over time
  const [lastLeftFootStrike, setLastLeftFootStrike] = useState(null);
  const [lastRightFootStrike, setLastRightFootStrike] = useState(null);
  const [leftFootContactStart, setLeftFootContactStart] = useState(null);
  const [rightFootContactStart, setRightFootContactStart] = useState(null);
  const [cadence, setCadence] = useState(0);
  const [avgLeftFootContactTime, setAvgLeftFootContactTime] = useState(0);
  const [avgRightContactTime, setAvgRightContactTime] = useState(0);
  
  const { t } = useLanguage(); // Use the translation hook

  const calculateJointAngles = (landmarks) => {
    const angles = [];
    
    const calculateAngle = (a, b, c) => {
      const ab = { x: a.x - b.x, y: a.y - b.y };
      const cb = { x: c.x - b.x, y: c.y - b.y };
      
      const dot = ab.x * cb.x + ab.y * cb.y;
      const cross = ab.x * cb.y - ab.y * cb.x;
      
      const angle = Math.atan2(cross, dot);
      return Math.abs(angle * 180 / Math.PI);
    };

    try {
      // Left knee
      if (landmarks[23] && landmarks[25] && landmarks[27]) {
        const angle = calculateAngle(landmarks[23], landmarks[25], landmarks[27]);
        angles.push({
          name: 'Left Knee',
          angle: Math.round(angle),
          position: landmarks[25],
          optimal: 165,
          status: getAngleStatus(angle, 165, 10)
        });
      }

      // Right knee
      if (landmarks[24] && landmarks[26] && landmarks[28]) {
        const angle = calculateAngle(landmarks[24], landmarks[26], landmarks[28]);
        angles.push({
          name: 'Right Knee',
          angle: Math.round(angle),
          position: landmarks[26],
          optimal: 165,
          status: getAngleStatus(angle, 165, 10)
        });
      }

      // Left hip
      if (landmarks[11] && landmarks[23] && landmarks[25]) {
        const angle = calculateAngle(landmarks[11], landmarks[23], landmarks[25]);
        angles.push({
          name: 'Left Hip',
          angle: Math.round(angle),
          position: landmarks[23],
          optimal: 170,
          status: getAngleStatus(angle, 170, 15)
        });
      }

      // Right hip
      if (landmarks[12] && landmarks[24] && landmarks[26]) {
        const angle = calculateAngle(landmarks[12], landmarks[24], landmarks[26]);
        angles.push({
          name: 'Right Hip',
          angle: Math.round(angle),
          position: landmarks[24],
          optimal: 170,
          status: getAngleStatus(angle, 170, 15)
        });
      }
    } catch (error) {
      console.warn('Error calculating angles:', error);
    }

    return angles;
  };

  const getAngleStatus = (current, optimal, tolerance) => {
    const diff = Math.abs(current - optimal);
    if (diff <= tolerance * 0.5) return 'optimal';
    if (diff <= tolerance) return 'goodStatus';
    return 'needs_work';
  };

  const drawPoseOverlay = (landmarks, ctx) => {
    if (!landmarks || !ctx) return;
    
    const canvas = ctx.canvas;
    
    // Draw pose connections
    const connections = [
      // Face
      [0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], [5, 6], [6, 8],
      // Torso
      [11, 12], [11, 23], [12, 24], [23, 24],
      // Arms
      [11, 13], [13, 15], [12, 14], [14, 16],
      // Legs
      [23, 25], [25, 27], [24, 26], [26, 28],
      // Feet
      [27, 29], [27, 31], [28, 30], [28, 32]
    ];

    // Draw connections
    ctx.strokeStyle = '#00ff41';
    ctx.lineWidth = 3;
    connections.forEach(([start, end]) => {
      if (landmarks[start] && landmarks[end] && 
          landmarks[start].visibility > 0.5 && landmarks[end].visibility > 0.5) {
        ctx.beginPath();
        ctx.moveTo(landmarks[start].x * canvas.width, landmarks[start].y * canvas.height);
        ctx.lineTo(landmarks[end].x * canvas.width, landmarks[end].y * canvas.height);
        ctx.stroke();
      }
    });

    // Draw landmarks
    landmarks.forEach((point, index) => {
      if (point && point.visibility > 0.5) {
        const x = point.x * canvas.width;
        const y = point.y * canvas.height;
        
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        
        // Color code by body part
        if (index <= 10) {
          ctx.fillStyle = '#ffd700'; // Head - gold
        } else if (index <= 22) {
          ctx.fillStyle = '#ff6b6b'; // Arms - red
        } else {
          ctx.fillStyle = '#4ecdc4'; // Legs - teal
        }
        
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });

    // Calculate and draw joint angles
    const angles = calculateJointAngles(landmarks);
    
    // Draw angle labels on actual body parts
    ctx.font = 'bold 12px Arial';
    angles.forEach(angle => {
      if (angle.position && angle.position.visibility > 0.5) {
        const x = angle.position.x * canvas.width;
        const y = angle.position.y * canvas.height;
        
        const text = `${angle.angle}°`;
        const metrics = ctx.measureText(text);
        const padding = 4;
        
        // Background color based on angle quality
        ctx.fillStyle = angle.status === 'optimal' ? '#10b981' : 
                       angle.status === 'goodStatus' ? '#f59e0b' : '#ef4444';
        ctx.fillRect(x - metrics.width/2 - padding, y - 20 - padding, 
                    metrics.width + padding*2, 20 + padding*2);
        
        // White text
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(text, x, y - 8);
        ctx.textAlign = 'left';
      }
    });

    // Update analysis data with real pose data
    setAnalysisData(prev => ({
      ...prev,
      frameCount: prev.frameCount + 1,
      metrics: { jointAngles: angles }
    }));

    // Send real data to parent
    if (onAnalysisUpdate) {
      onAnalysisUpdate({
        frame: currentFrame,
        pose: landmarks,
        angles: angles,
        realData: true
      });
    }
  };

  const drawVideoWithPose = (landmarks) => {
    if (!canvasRef.current || !videoRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const video = videoRef.current;
    
    // Clear and draw video frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Draw pose overlay
    drawPoseOverlay(landmarks, ctx);
  };

  const updatePoseHistoryAndCalculateMetrics = (landmarks, currentTime) => {
    let currentCadence = 0;
    let currentLeftContactTime = 0;
    let currentRightContactTime = 0;

    // Cadence calculation (simplified: count peaks in ankle movement)
    if (poseHistory.length > 1) {
      const prevLandmarks = poseHistory[poseHistory.length - 2].landmarks;
      const currentLeftAnkleY = landmarks[27]?.y;
      const prevLeftAnkleY = prevLandmarks[27]?.y;

      const currentRightAnkleY = landmarks[28]?.y;
      const prevRightAnkleY = prevLandmarks[28]?.y;

      // Detect left foot strike (simplified: when ankle goes down and then up)
      if (prevLeftAnkleY && currentLeftAnkleY && prevLeftAnkleY < currentLeftAnkleY) {
        // This is a simplified detection. A real one would involve finding troughs/peaks.
        if (!lastLeftFootStrike) {
          setLastLeftFootStrike(currentTime);
        } else {
          const timeDiff = currentTime - lastLeftFootStrike;
          if (timeDiff > 0.1) { // Avoid very rapid false positives
            currentCadence = 60 / (timeDiff * 2); // Steps per minute (2 steps per cycle)
            setCadence(prevCadence => (prevCadence === 0 ? currentCadence : (prevCadence * 0.9 + currentCadence * 0.1))); // Smooth average
            setLastLeftFootStrike(currentTime);
          }
        }
      }

      // Detect right foot strike
      if (prevRightAnkleY && currentRightAnkleY && prevRightAnkleY < currentRightAnkleY) {
        if (!lastRightFootStrike) {
          setLastRightFootStrike(currentTime);
        } else {
          const timeDiff = currentTime - lastRightFootStrike;
          if (timeDiff > 0.1) {
            currentCadence = 60 / (timeDiff * 2);
            setCadence(prevCadence => (prevCadence === 0 ? currentCadence : (prevCadence * 0.9 + currentCadence * 0.1)));
            setLastRightFootStrike(currentTime);
          }
        }
      }
    }

    // Ground Contact Time calculation (simplified: check if heel/ankle is low)
    const leftHeelY = landmarks[29]?.y;
    const rightHeelY = landmarks[30]?.y;

    const groundContactThreshold = 0.9; // Example threshold, needs tuning

    // Left foot contact
    if (leftHeelY && leftHeelY > groundContactThreshold) {
      if (!leftFootContactStart) {
        setLeftFootContactStart(currentTime);
      } else {
        const contactDuration = currentTime - leftFootContactStart;
        currentLeftContactTime = contactDuration; // Capture for current frame
        setAvgLeftFootContactTime(prevTime => (prevTime === 0 ? contactDuration : (prevTime * 0.9 + contactDuration * 0.1)));
      }
    } else {
      setLeftFootContactStart(null);
    }

    // Right foot contact
    if (rightHeelY && rightHeelY > groundContactThreshold) {
      if (!rightFootContactStart) {
        setRightFootContactStart(currentTime);
      } else {
        const contactDuration = currentTime - rightFootContactStart;
        currentRightContactTime = contactDuration; // Capture for current frame
        setAvgRightContactTime(prevTime => (prevTime === 0 ? contactDuration : (prevTime * 0.9 + contactDuration * 0.1)));
      }
    } else {
      setRightFootContactStart(null);
    }
   
    // Update parent with all analysis data
    if (onAnalysisUpdate) {
      onAnalysisUpdate({
        frame: currentFrame,
        pose: landmarks,
        angles: calculateJointAngles(landmarks),
        cadence: Math.round(currentCadence),
        leftFootContactTime: Math.round(currentLeftContactTime * 1000),
        rightFootContactTime: Math.round(currentRightContactTime * 1000),
        realData: true
      });
    }
    
    setPoseHistory(prevHistory => {
      const newEntry = { 
        landmarks, 
        time: currentTime, 
        cadence: currentCadence, 
        leftFootContactTime: currentLeftContactTime, 
        rightFootContactTime: currentRightContactTime 
      };
      const newHistory = [...prevHistory, newEntry];
      // Keep history to a reasonable size, e.g., last 5 seconds at 30 FPS = 150 frames
      if (newHistory.length > 150) {
        return newHistory.slice(newHistory.length - 150);
      }
      return newHistory;
    });

  };

  // Real-time video processing with MediaPipe
  const processVideoFrame = useCallback(async () => {
    console.log('processVideoFrame: Start', { isPlaying, isAnalyzing, useWebcam, videoReadyState: videoRef.current?.readyState, videoDuration: videoRef.current?.duration });
    if (!poseLandmarkerRef.current || !videoRef.current || !canvasRef.current) {
      console.log('processVideoFrame: Refs not ready', { poseLandmarker: !!poseLandmarkerRef.current, video: !!videoRef.current, canvas: !!canvasRef.current });
      return;
    }

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Only process if video is ready and playing
      if (video.readyState >= 2 && isPlaying) { // Changed condition to isPlaying
        console.log('processVideoFrame: Video ready and playing. Current time:', video.currentTime);
        
        if (useWebcam) {
          console.log('processVideoFrame: Using webcam');
          // Real-time webcam analysis
          const results = await poseLandmarkerRef.current.detectForVideo(video, performance.now());
          
          if (results.landmarks && results.landmarks[0]) {
            console.log('processVideoFrame: Webcam landmarks detected', results.landmarks[0].length);
            drawVideoWithPose(results.landmarks[0]);
            updatePoseHistoryAndCalculateMetrics(results.landmarks[0], video.currentTime); // Update and calculate
          }
          
        } else if (isAnalyzing) { // Only analyze if isAnalyzing is true
          console.log('processVideoFrame: Analyzing uploaded video');
          // Analyze uploaded video frame by frame
          const currentTimestampMs = video.currentTime * 1000;
          // Ensure monotonically increasing timestamp for MediaPipe
          const timestampToPass = Math.max(currentTimestampMs, lastVideoTimestampMs.current + 1);
          
          const results = await poseLandmarkerRef.current.detectForVideo(video, timestampToPass);
          lastVideoTimestampMs.current = timestampToPass; // Update the last timestamp
          
          if (results.landmarks && results.landmarks[0]) {
            console.log('processVideoFrame: Uploaded video landmarks detected', results.landmarks[0].length);
            // Draw the actual video frame
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw video frame first
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            // Then draw pose analysis on top
            drawPoseOverlay(results.landmarks[0], ctx);

            updatePoseHistoryAndCalculateMetrics(results.landmarks[0], video.currentTime); // Update and calculate
            
            // console.log(`Frame ${Math.floor(video.currentTime * 30)}: Found ${results.landmarks[0].length} landmarks`);
          } else {
            console.log('processVideoFrame: No landmarks detected in this frame');
            // If no pose detected, just show the video frame
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            // Show "no pose detected" message
            ctx.fillStyle = '#ff6b6b';
            ctx.font = 'bold 16px Arial';
            ctx.fillText(t('No pose detected in this frame'), 20, 50); // Translated
          }
        } else { // If not analyzing, just draw the video frame
          console.log('processVideoFrame: Video playing, but not analyzing. Just drawing video frame.');
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        }
        
        // Update frame counter
        setCurrentFrame(Math.floor(video.currentTime * 30));
        const newVideoProgress = (video.currentTime / video.duration) * 100;
        console.log(`Frame ${currentFrame}, Progress: ${newVideoProgress.toFixed(2)}%`);
        setVideoProgress(newVideoProgress); // Update video progress
        if (onAnalysisProgress) {
          onAnalysisProgress(newVideoProgress);
        }
      } else {
        console.warn('processVideoFrame: Video not ready or not playing', { readyState: video.readyState, isPlaying });
      }
    } catch (error) {
      console.warn('Frame processing error:', error);
      if (error.message.includes("Failed to execute 'detect' on 'PoseLandmarker': The video must be in the PLAYING state.")) {
        console.error('MediaPipe error: Video not in PLAYING state. This might indicate the video paused unexpectedly.');
        setIsPlaying(false);
        setIsAnalyzing(false);
      }
      // Potentially add more specific error handling or user feedback here
    }
  }, [isPlaying, isAnalyzing, useWebcam, t, updatePoseHistoryAndCalculateMetrics, drawVideoWithPose, drawPoseOverlay, onAnalysisProgress]); // Updated dependencies

  // Animation loop for video analysis
  useEffect(() => {
    let animationId;
    console.log('Animation loop useEffect: isPlaying', isPlaying);
    if (isPlaying) { // Loop runs if video is playing
      const animate = () => {
        console.log('Animation frame requested. Current time:', videoRef.current?.currentTime);
        processVideoFrame();
        animationId = requestAnimationFrame(animate);
      };
      animationId = requestAnimationFrame(animate);
    }
    
    return () => {
      console.log('Animation loop cleanup', animationId);
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isPlaying, processVideoFrame]); // Updated dependencies

  const togglePlayPause = () => {
    console.log('togglePlayPause called. Current isPlaying:', isPlaying);
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
        setIsAnalyzing(false); // Stop analysis when paused
        console.log('Video paused. isPlaying: false, isAnalyzing: false');
      } else {
        videoRef.current.play();
        setIsPlaying(true);
        setIsAnalyzing(true); // Start analysis when playing
        console.log('Video playing. isPlaying: true, isAnalyzing: true');
      }
    }
  };

  const startAnalysis = () => {
    console.log('startAnalysis called. Current isAnalyzing:', isAnalyzing);
    // This button will now *toggle* the analysis state for a playing video
    // If video is not playing, it will start playback and analysis
    if (videoRef.current) {
      if (!isPlaying) {
        videoRef.current.play();
        setIsPlaying(true);
        console.log('Video not playing, starting playback');
      }
      setIsAnalyzing(prev => !prev); // Toggle analysis
      console.log('isAnalyzing toggled to:', !isAnalyzing);
    }
  };

  const resetVideo = () => {
    console.log('resetVideo called.');
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.pause();
    }
    setCurrentFrame(0);
    setIsPlaying(false);
    setIsAnalyzing(false);
    setPoseHistory([]); // Clear pose history on reset
    setLastLeftFootStrike(null);
    setLastRightFootStrike(null);
    setLeftFootContactStart(null);
    setRightFootContactStart(null);
    setCadence(0);
    setAvgLeftFootContactTime(0);
    setAvgRightContactTime(0);
    lastVideoTimestampMs.current = 0; // Reset timestamp on reset
    
    // Clear canvas
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  // Initialize MediaPipe Pose Landmarker
  useEffect(() => {
    const initializeMediaPipe = async () => {
      try {
        // console.log('Initializing MediaPipe Pose Landmarker...');
        
        // Import MediaPipe modules
        const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision');
        
        // Create vision fileset
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        );
        
        // Create pose landmarker
        const poseLandmarker = await PoseLandmarker.createFromOptions(
          vision,
          {
            baseOptions: {
              modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'
            },
            runningMode: 'VIDEO',
            numPoses: 1,
            minPoseDetectionConfidence: 0.5,
            minPosePresenceConfidence: 0.5,
            minTrackingConfidence: 0.5
          }
        );
        
        poseLandmarkerRef.current = poseLandmarker;
        setIsInitialized(true);
        // console.log('✅ MediaPipe initialized successfully');
        
      } catch (error) {
        console.error('❌ MediaPipe initialization error:', error);
        // Fallback to demo mode
        setIsInitialized(true);
      }
    };

    initializeMediaPipe();
  }, []);

  // Setup video and canvas
  useEffect(() => {
    console.log('Video/Canvas useEffect triggered. videoFile:', videoFile);
    if (videoFile && videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      // Create video URL from uploaded file
      const url = URL.createObjectURL(videoFile);
      video.src = url;
      console.log('Video src set to:', url);
      
      video.onloadedmetadata = () => {
        console.log('Video loadedmetadata event fired. Video readyState:', video.readyState, 'Duration:', video.duration);
        if (isNaN(video.duration) || video.duration === 0) {
          console.error('VideoAnalysisPlayer: Invalid video duration detected!', video.duration);
          // Potentially handle this error, e.g., show an error message to the user
        }
        // Setup canvas to match video dimensions
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        
        // Draw initial frame on canvas immediately
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        console.log(`Video loaded: ${video.videoWidth}x${video.videoHeight}, duration: ${video.duration}s`);
        setTotalFrames(Math.floor(video.duration * 30)); // 30 FPS estimate
        setVideoDuration(video.duration);
        lastVideoTimestampMs.current = 0; // Reset timestamp on new video load
        // Automatically start playback and analysis after metadata loads
        video.play(); // Play video automatically
        setIsPlaying(true);
        setIsAnalyzing(true); // Start analysis immediately
        console.log('Video played automatically and analysis started.');
      };
    
      video.onerror = (e) => {
        console.error('Video loading error:', e);
      };
      
      // Call onAnalysisComplete when video ends
      video.onended = () => {
        console.log('Video ended, calling onAnalysisComplete');
        if (onAnalysisComplete) {
          onAnalysisComplete(poseHistory); // Pass the full pose history
        }
        setIsPlaying(false);
        setIsAnalyzing(false);
        console.log('Video ended. isPlaying: false, isAnalyzing: false');
      };

      // Cleanup
      return () => {
        console.log('Video/Canvas useEffect cleanup. Revoking URL:', url);
        URL.revokeObjectURL(url);
      };
    } else {
      console.log('Video/Canvas useEffect: Missing videoFile, videoRef, or canvasRef', { videoFile: !!videoFile, videoRef: !!videoRef.current, canvasRef: !!canvasRef.current });
    }
  }, [videoFile, onAnalysisComplete, poseHistory]); // Added onAnalysisComplete and poseHistory to dependencies

  // Initialize webcam
  const initializeWebcam = async () => {
    console.log('initializeWebcam called.');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.addEventListener('loadeddata', () => {
          setUseWebcam(true);
          console.log('✅ Webcam initialized');
        });
      }
    } catch (error) {
      console.error('❌ Webcam initialization error:', error);
    }
  };

  if (!videoFile) return null;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 space-y-6">
      <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Eye className="w-6 h-6 text-blue-600" />
        {t('MediaPipe Pose Analysis')}
        {isAnalyzing && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 ml-3">
            <Activity className="w-4 h-4 mr-1" />
            {t('Live Analysis')}
          </span>
        )}
        {isInitialized && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 ml-3">
            ✅ {t('MediaPipe Ready')}
          </span>
        )}
      </h2>

      {/* Video and Canvas */}
      <div className="relative bg-black rounded-lg overflow-hidden border border-slate-200 aspect-video">
        <video
          ref={videoRef}
          className="w-full h-full object-contain absolute top-0 left-0"
          style={{ display: 'none' }} // Hide the video element, content will be drawn on canvas
          playsInline
          muted
          onTimeUpdate={() => {
            if (!isNaN(videoRef.current.duration) && videoRef.current.duration > 0) {
              setVideoProgress((videoRef.current.currentTime / videoRef.current.duration) * 100);
              if (onAnalysisProgress) {
                onAnalysisProgress(videoRef.current.currentTime / videoRef.current.duration * 100);
              }
            } else {
              console.warn('VideoAnalysisPlayer: Skipping progress update due to invalid video duration.', videoRef.current.duration);
            }
            console.log('Video onTimeUpdate: Current time', videoRef.current.currentTime);
          }}
          onLoadedMetadata={() => {
            setVideoDuration(videoRef.current.duration);
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            console.log('Video onLoadedMetadata: Video dimensions', video.videoWidth, video.videoHeight);
          }}
        />
        
        <canvas
          ref={canvasRef}
          className="w-full h-full object-contain"
        />
        
        <div className="absolute top-4 right-4 bg-slate-900 bg-opacity-75 text-white px-3 py-1 rounded-md text-sm font-mono">
          {t('Frame')}: {currentFrame} / {totalFrames}
        </div>
      </div>

      {/* Progress Slider */}
      <input
        type="range"
        min="0"
        max="100"
        step="0.1"
        value={videoProgress}
        onChange={(e) => {
          if (videoRef.current) {
            const value = parseFloat(e.target.value);
            const newTime = (value / 100) * videoDuration;
            videoRef.current.currentTime = newTime;
            setCurrentFrame(Math.floor(newTime * 30));
            setVideoProgress(value);
            // console.log('Slider changed: newTime', newTime);
          }
        }}
        className="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-md [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-blue-600 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:shadow-md"
      />

      {/* Controls */}
      <div className="flex items-center justify-center space-x-4">
        <button 
          onClick={togglePlayPause} 
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center transition duration-200 ease-in-out shadow-md"
        >
          {isPlaying ? (
            <><Pause className="w-5 h-5 mr-2" /> {t('Pause')}</>
          ) : (
            <><Play className="w-5 h-5 mr-2" /> {t('Play')}</>
          )}
        </button>
        
        <button 
          onClick={startAnalysis} 
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center transition duration-200 ease-in-out shadow-md"
        >
          <Activity className="w-5 h-5 mr-2" />
          {isAnalyzing ? t('Stop') : t('Start')} {t('Analysis')}
        </button>
        
        <button 
          onClick={initializeWebcam} 
          disabled={useWebcam} 
          className={`py-2 px-4 rounded-lg flex items-center justify-center transition duration-200 ease-in-out shadow-md 
            ${useWebcam ? 'bg-slate-300 text-slate-600 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700 text-white'}`}
        >
          <Camera className="w-5 h-5 mr-2" />
          {useWebcam ? t('Webcam Active') : t('Use Webcam')}
        </button>
        
        <button 
          onClick={resetVideo} 
          className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-2 px-4 rounded-lg flex items-center justify-center transition duration-200 ease-in-out shadow-md"
        >
          <RotateCcw className="w-5 h-5 mr-2" />
          {t('Reset')}
        </button>
      </div>

      {/* Live Metrics */}
      {isAnalyzing && analysisData.metrics.jointAngles.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-lg shadow-sm">
          {analysisData.metrics.jointAngles.map((angle, index) => (
            <div key={index} className="flex flex-col items-center justify-center p-3 border border-slate-200 rounded-lg bg-white">
              <div className="text-sm font-medium text-slate-700 mb-1">{t(angle.name)}</div>
              <div className={`text-2xl font-bold ${angle.status === 'optimal' ? 'text-green-600' : 
                angle.status === 'goodStatus' ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {angle.angle}{t('°')}
              </div>
              <div className="text-xs text-slate-500 mt-1">{t('Optimal:')} {angle.optimal}{t('°')}</div>
            </div>
          ))}
          <div className="flex flex-col items-center justify-center p-3 border border-slate-200 rounded-lg bg-white">
            <div className="text-sm font-medium text-slate-700 mb-1">{t('Cadence')}</div>
            <div className="text-2xl font-bold text-slate-800">
              {Math.round(cadence)} {t('steps per minute')}
            </div>
          </div>
          <div className="flex flex-col items-center justify-center p-3 border border-slate-200 rounded-lg bg-white">
            <div className="text-sm font-medium text-slate-700 mb-1">{t('Left Foot Contact Time')}</div>
            <div className="text-2xl font-bold text-slate-800">
              {Math.round(avgLeftFootContactTime * 1000)} {t('milliseconds')}
            </div>
          </div>
          <div className="flex flex-col items-center justify-center p-3 border border-slate-200 rounded-lg bg-white">
            <div className="text-sm font-medium text-slate-700 mb-1">{t('Right Foot Contact Time')}</div>
            <div className="text-2xl font-bold text-slate-800">
              {Math.round(avgRightContactTime * 1000)} {t('milliseconds')}
            </div>
          </div>
        </div>
      )}

      {/* Status & Legend */}
      <div className="flex flex-wrap items-center justify-between text-sm text-slate-600 pt-4 border-t border-slate-200">
        <div className="flex items-center space-x-4 mb-2 sm:mb-0">
          <span className="font-medium">
            {isInitialized ? t('MediaPipe Ready') : t('Initializing...')}
          </span>
          {useWebcam && <span className="inline-flex items-center text-blue-600">📷 {t('Webcam Active')}</span>}
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span>{t('Optimal')}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span>{t('GoodStatus')}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>{t('Needs Work')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoAnalysisPlayer;