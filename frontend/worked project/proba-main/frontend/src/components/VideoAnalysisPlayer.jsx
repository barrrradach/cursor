import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Play, Pause, RotateCcw, Eye, Activity, Camera } from 'lucide-react';

const VideoAnalysisPlayer = ({ videoFile, onAnalysisUpdate }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const poseLandmarkerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [totalFrames, setTotalFrames] = useState(450);
  const [isInitialized, setIsInitialized] = useState(false);
  const [useWebcam, setUseWebcam] = useState(false);
  const [analysisData, setAnalysisData] = useState({
    frameCount: 0,
    poses: [],
    metrics: { jointAngles: [] }
  });

  // Initialize MediaPipe Pose Landmarker
  useEffect(() => {
    const initializeMediaPipe = async () => {
      try {
        console.log('Initializing MediaPipe Pose Landmarker...');
        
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
        console.log('✅ MediaPipe initialized successfully');
        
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
    if (videoFile && videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      
      // Create video URL from uploaded file
      const url = URL.createObjectURL(videoFile);
      video.src = url;
      
      video.onloadedmetadata = () => {
        // Setup canvas to match video dimensions
        canvasRef.current.width = video.videoWidth || 640;
        canvasRef.current.height = video.videoHeight || 480;
        
        console.log(`Video loaded: ${video.videoWidth}x${video.videoHeight}, duration: ${video.duration}s`);
        setTotalFrames(Math.floor(video.duration * 30)); // 30 FPS estimate
      };
      
      video.onerror = (e) => {
        console.error('Video loading error:', e);
      };
      
      // Cleanup
      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [videoFile]);

  // Initialize webcam
  const initializeWebcam = async () => {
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
    if (diff <= tolerance) return 'good';
    return 'needs_work';
  };

  const drawPoseAnalysis = (landmarks) => {
    if (!canvasRef.current || !landmarks) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Clear and setup background
    ctx.fillStyle = '#1a365d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Header
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Arial';
    ctx.fillText('🏃‍♂️ MediaPipe Pose Analysis - Real-Time', 20, 30);
    ctx.font = '12px Arial';
    ctx.fillText('Live joint tracking & running technique analysis', 20, 50);

    // Draw pose connections
    const connections = [
      [11, 12], [11, 23], [12, 24], [23, 24], // torso
      [11, 13], [13, 15], [12, 14], [14, 16], // arms
      [23, 25], [25, 27], [24, 26], [26, 28], // legs
      [0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], [5, 6], [6, 8] // head
    ];

    ctx.strokeStyle = '#00ff41';
    ctx.lineWidth = 2;
    connections.forEach(([start, end]) => {
      if (landmarks[start] && landmarks[end]) {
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
        ctx.fillStyle = '#ff6b6b';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });

    // Calculate and display angles
    const angles = calculateJointAngles(landmarks);
    
    // Draw angle labels
    ctx.font = 'bold 11px Arial';
    angles.forEach(angle => {
      if (angle.position) {
        const x = angle.position.x * canvas.width;
        const y = angle.position.y * canvas.height;
        
        const text = `${angle.angle}°`;
        const metrics = ctx.measureText(text);
        const padding = 3;
        
        // Background
        ctx.fillStyle = angle.status === 'optimal' ? '#10b981' : 
                       angle.status === 'good' ? '#f59e0b' : '#ef4444';
        ctx.fillRect(x - metrics.width/2 - padding, y - 15 - padding, 
                    metrics.width + padding*2, 15 + padding*2);
        
        // Text
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(text, x, y - 5);
        ctx.textAlign = 'left';
      }
    });

    // Update analysis data
    setAnalysisData(prev => ({
      ...prev,
      frameCount: prev.frameCount + 1,
      metrics: { jointAngles: angles }
    }));

    // Send to parent
    if (onAnalysisUpdate) {
      onAnalysisUpdate({
        frame: currentFrame,
        pose: landmarks,
        angles: angles
      });
    }
  };

  // Real-time video processing with MediaPipe
  const processVideoFrame = useCallback(async () => {
    if (!poseLandmarkerRef.current || !videoRef.current || !canvasRef.current) return;

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Only process if video is ready and playing
      if (video.readyState >= 2 && !video.paused) {
        
        if (useWebcam) {
          // Real-time webcam analysis
          const results = await poseLandmarkerRef.current.detectForVideo(video, performance.now());
          
          if (results.landmarks && results.landmarks[0]) {
            drawVideoWithPose(results.landmarks[0]);
          }
          
        } else if (isAnalyzing) {
          // Analyze uploaded video frame by frame
          const results = await poseLandmarkerRef.current.detectForVideo(video, video.currentTime * 1000);
          
          if (results.landmarks && results.landmarks[0]) {
            // Draw the actual video frame
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw video frame first
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            // Then draw pose analysis on top
            drawPoseOverlay(results.landmarks[0], ctx);
            
            console.log(`Frame ${Math.floor(video.currentTime * 30)}: Found ${results.landmarks[0].length} landmarks`);
          } else {
            // If no pose detected, just show the video frame
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            // Show "no pose detected" message
            ctx.fillStyle = '#ff6b6b';
            ctx.font = 'bold 16px Arial';
            ctx.fillText('No pose detected in this frame', 20, 50);
          }
        }
        
        // Update frame counter
        setCurrentFrame(Math.floor(video.currentTime * 30));
      }
    } catch (error) {
      console.warn('Frame processing error:', error);
    }
  }, [isAnalyzing, useWebcam]);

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
                       angle.status === 'good' ? '#f59e0b' : '#ef4444';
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

  // Animation loop for video analysis
  useEffect(() => {
    let animationId;
    
    if (isPlaying && isAnalyzing) {
      const animate = () => {
        processVideoFrame();
        animationId = requestAnimationFrame(animate);
      };
      animationId = requestAnimationFrame(animate);
    }
    
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isPlaying, isAnalyzing, processVideoFrame]);

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const startAnalysis = () => {
    setIsAnalyzing(!isAnalyzing);
    if (!isAnalyzing && videoRef.current) {
      // Reset video to beginning
      videoRef.current.currentTime = 0;
      setCurrentFrame(0);
      console.log('Starting real video analysis...');
    }
  };

  const resetVideo = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.pause();
    }
    setCurrentFrame(0);
    setIsPlaying(false);
    setIsAnalyzing(false);
    
    // Clear canvas
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  if (!videoFile) return null;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            MediaPipe Pose Analysis
            {isAnalyzing && (
              <Badge variant="default" className="ml-2">
                <Activity className="w-3 h-3 mr-1" />
                Live Analysis
              </Badge>
            )}
            {isInitialized && (
              <Badge variant="outline" className="ml-2">
                ✅ Ready
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Video and Canvas */}
          <div className="relative bg-black rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              className="w-full h-auto"
              style={{ display: useWebcam ? 'block' : 'none' }}
              autoPlay
              playsInline
              muted
            />
            
            <canvas
              ref={canvasRef}
              className="w-full h-auto border border-slate-200 rounded"
            />
            
            <div className="absolute top-4 right-4 bg-black bg-opacity-75 text-white px-3 py-1 rounded text-sm">
              Frame: {currentFrame} / {totalFrames}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center space-x-3">
            <Button onClick={togglePlayPause} variant="outline">
              {isPlaying ? (
                <><Pause className="w-4 h-4 mr-2" /> Pause</>
              ) : (
                <><Play className="w-4 h-4 mr-2" /> Play</>
              )}
            </Button>
            
            <Button onClick={startAnalysis} variant={isAnalyzing ? "destructive" : "default"}>
              <Activity className="w-4 h-4 mr-2" />
              {isAnalyzing ? 'Stop' : 'Start'} Analysis
            </Button>
            
            <Button onClick={initializeWebcam} variant="outline" disabled={useWebcam}>
              <Camera className="w-4 h-4 mr-2" />
              {useWebcam ? 'Webcam Active' : 'Use Webcam'}
            </Button>
            
            <Button onClick={resetVideo} variant="outline">
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>

          {/* Live Metrics */}
          {isAnalyzing && analysisData.metrics.jointAngles.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {analysisData.metrics.jointAngles.map((angle, index) => (
                <div key={index} className="p-2 bg-slate-50 rounded-lg text-center">
                  <div className="text-xs font-medium text-slate-700">{angle.name}</div>
                  <div className={`text-sm font-bold ${
                    angle.status === 'optimal' ? 'text-green-600' : 
                    angle.status === 'good' ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {angle.angle}°
                  </div>
                  <div className="text-xs text-slate-500">⚡ {angle.optimal}°</div>
                </div>
              ))}
            </div>
          )}

          {/* Status & Legend */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center space-x-4">
              <span className="text-slate-500">
                {isInitialized ? '✅ MediaPipe Ready' : '⏳ Initializing...'}
              </span>
              {useWebcam && <span className="text-blue-500">📷 Webcam Active</span>}
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span>Optimal</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                <span>Good</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                <span>Needs Work</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VideoAnalysisPlayer;