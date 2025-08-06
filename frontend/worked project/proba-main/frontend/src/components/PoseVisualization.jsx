import React, { useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Eye, Play, Pause } from 'lucide-react';
import { Button } from './ui/button';

const PoseVisualization = ({ data }) => {
  const canvasRef = useRef(null);
  const [isPlaying, setIsPlaying] = React.useState(false);

  useEffect(() => {
    if (!canvasRef.current || !data) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = 640;
    canvas.height = 480;
    
    // Clear canvas
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw skeleton representation
    drawSkeleton(ctx, data.poseKeypoints);
    
  }, [data]);

  const drawSkeleton = (ctx, keypoints) => {
    if (!keypoints) return;

    // Define connections between joints
    const connections = [
      // Head and torso
      [15, 16], [15, 13], [16, 14], [13, 11], [14, 12], [11, 12],
      // Left arm
      [11, 13], [13, 15],
      // Right arm  
      [12, 14], [14, 16],
      // Left leg
      [11, 23], [23, 25], [25, 27],
      // Right leg
      [12, 24], [24, 26], [26, 28],
      // Hip connection
      [23, 24]
    ];

    // Draw connections
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    connections.forEach(([start, end]) => {
      if (keypoints[start] && keypoints[end]) {
        ctx.beginPath();
        ctx.moveTo(keypoints[start].x, keypoints[start].y);
        ctx.lineTo(keypoints[end].x, keypoints[end].y);
        ctx.stroke();
      }
    });

    // Draw keypoints with color coding based on analysis
    keypoints.forEach((point, index) => {
      if (point && point.visibility > 0.5) {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 6, 0, 2 * Math.PI);
        
        // Color based on joint analysis
        const jointScore = getJointScore(index, data.jointAngles);
        if (jointScore >= 80) {
          ctx.fillStyle = '#22c55e'; // Green - good
        } else if (jointScore >= 60) {
          ctx.fillStyle = '#eab308'; // Yellow - needs attention
        } else {
          ctx.fillStyle = '#ef4444'; // Red - needs improvement
        }
        
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });

    // Add angle indicators for key joints
    drawAngleIndicators(ctx, data.jointAngles);
  };

  const drawAngleIndicators = (ctx, jointAngles) => {
    if (!jointAngles) return;

    jointAngles.forEach((joint, index) => {
      if (joint.position) {
        ctx.save();
        ctx.translate(joint.position.x, joint.position.y);
        
        // Draw angle arc
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, (joint.current / 180) * Math.PI);
        ctx.strokeStyle = joint.score >= 80 ? '#22c55e' : joint.score >= 60 ? '#eab308' : '#ef4444';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Draw angle text
        ctx.fillStyle = '#1e293b';
        ctx.font = '12px sans-serif';
        ctx.fillText(`${joint.current}°`, 25, 5);
        
        ctx.restore();
      }
    });
  };

  const getJointScore = (jointIndex, jointAngles) => {
    const relevantJoints = {
      25: 'Left Knee', 26: 'Right Knee', // Knees
      23: 'Left Hip', 24: 'Right Hip',   // Hips  
      27: 'Left Ankle', 28: 'Right Ankle' // Ankles
    };
    
    const jointName = relevantJoints[jointIndex];
    if (jointName) {
      const joint = jointAngles.find(j => j.name === jointName);
      return joint ? joint.score : 75;
    }
    return 75; // Default score
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Pose Analysis Visualization
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600">
                Visual representation of your running form with color-coded joint analysis
              </p>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? (
                  <><Pause className="w-4 h-4 mr-1" /> Pause</>
                ) : (
                  <><Play className="w-4 h-4 mr-1" /> Play</>
                )}
              </Button>
            </div>
            
            <div className="bg-slate-100 rounded-lg p-4">
              <canvas
                ref={canvasRef}
                className="w-full h-auto border border-slate-200 rounded bg-white"
                style={{ maxWidth: '100%' }}
              />
            </div>
            
            {/* Legend */}
            <div className="flex items-center justify-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span>Optimal (80-100)</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span>Good (60-79)</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span>Needs Work (0-59)</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Joint Analysis Details */}
      <Card>
        <CardHeader>
          <CardTitle>Critical Joint Angles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.jointAngles.slice(0, 6).map((joint, index) => (
              <div key={index} className="p-3 bg-slate-50 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-slate-700">{joint.name}</span>
                  <Badge variant={joint.score >= 80 ? "default" : joint.score >= 60 ? "secondary" : "destructive"}>
                    {joint.score}%
                  </Badge>
                </div>
                <div className="text-sm text-slate-600">
                  <div className="flex justify-between">
                    <span>Current: {joint.current}°</span>
                    <span>Target: {joint.optimal}°</span>
                  </div>
                </div>
                {joint.feedback && (
                  <p className="text-xs text-slate-500 mt-1">{joint.feedback}</p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PoseVisualization;