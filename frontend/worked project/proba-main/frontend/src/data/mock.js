// Mock data for running technique analysis
// This will be replaced with real analysis data from MediaPipe processing

export const mockAnalysisData = {
  overallScore: 78,
  cadence: 165, // steps per minute
  contactTime: 280, // milliseconds 
  strideLength: 1.35, // meters
  verticalOscillation: 8.2, // centimeters
  groundContactBalance: '48.5/51.5', // Left/Right ratio
  flightTime: 145, // milliseconds

  insights: [
    {
      type: 'positive',
      title: 'Good Cadence Range',
      description: 'Your cadence of 165 SPM is within the optimal range of 160-180 for recreational runners.'
    },
    {
      type: 'warning', 
      title: 'Slightly High Ground Contact Time',
      description: 'Ground contact time of 280ms could be improved. Aim for 200-250ms for better efficiency.'
    },
    {
      type: 'info',
      title: 'Balanced Left-Right Stride',
      description: 'Your ground contact balance shows minimal asymmetry, indicating good running symmetry.'
    }
  ],

  recommendations: [
    {
      category: 'Cadence Optimization',
      suggestion: 'Try increasing your cadence slightly to 170-175 SPM with shorter, quicker steps',
      priority: 'Medium'
    },
    {
      category: 'Ground Contact Reduction',
      suggestion: 'Focus on midfoot landing and quicker toe-off to reduce ground contact time',
      priority: 'High'
    },
    {
      category: 'Vertical Oscillation',
      suggestion: 'Your vertical movement is good. Maintain current form while focusing on forward momentum',
      priority: 'Low'
    }
  ],

  jointAngles: [
    {
      name: 'Left Knee',
      current: 162,
      optimal: 165,
      deviation: 3,
      score: 85,
      feedback: 'Good knee flexion angle during landing phase',
      position: { x: 280, y: 320 }
    },
    {
      name: 'Right Knee', 
      current: 158,
      optimal: 165,
      deviation: 7,
      score: 75,
      feedback: 'Slightly over-extended. Try to land with softer knee bend',
      position: { x: 360, y: 320 }
    },
    {
      name: 'Left Ankle',
      current: 95,
      optimal: 90,
      deviation: 5,
      score: 82,
      feedback: 'Good dorsiflexion angle for efficient push-off',
      position: { x: 270, y: 420 }
    },
    {
      name: 'Right Ankle',
      current: 88,
      optimal: 90, 
      deviation: 2,
      score: 90,
      feedback: 'Excellent ankle positioning throughout stride',
      position: { x: 370, y: 420 }
    },
    {
      name: 'Left Hip',
      current: 168,
      optimal: 170,
      deviation: 2,
      score: 88,
      feedback: 'Good hip extension for power generation',
      position: { x: 300, y: 240 }
    },
    {
      name: 'Right Hip',
      current: 172,
      optimal: 170,
      deviation: 2,
      score: 86,
      feedback: 'Slightly over-extended but within acceptable range',
      position: { x: 340, y: 240 }
    }
  ],

  // Mock pose keypoints (33 points from MediaPipe)
  poseKeypoints: [
    // Head keypoints
    { x: 320, y: 80, visibility: 0.9 },   // nose
    { x: 310, y: 75, visibility: 0.8 },   // left eye inner
    { x: 315, y: 70, visibility: 0.8 },   // left eye
    { x: 320, y: 72, visibility: 0.7 },   // left eye outer
    { x: 325, y: 72, visibility: 0.7 },   // right eye inner
    { x: 330, y: 70, visibility: 0.8 },   // right eye
    { x: 335, y: 75, visibility: 0.8 },   // right eye outer
    { x: 305, y: 85, visibility: 0.6 },   // left ear
    { x: 340, y: 85, visibility: 0.6 },   // right ear
    { x: 310, y: 90, visibility: 0.5 },   // mouth left
    { x: 330, y: 90, visibility: 0.5 },   // mouth right
    
    // Shoulder and arm keypoints
    { x: 300, y: 140, visibility: 0.95 },  // left shoulder (11)
    { x: 340, y: 140, visibility: 0.95 },  // right shoulder (12)
    { x: 285, y: 180, visibility: 0.9 },   // left elbow (13)
    { x: 355, y: 180, visibility: 0.9 },   // right elbow (14)
    { x: 270, y: 220, visibility: 0.85 },  // left wrist (15)
    { x: 370, y: 220, visibility: 0.85 },  // right wrist (16)
    { x: 265, y: 230, visibility: 0.7 },   // left pinky
    { x: 375, y: 230, visibility: 0.7 },   // right pinky
    { x: 268, y: 225, visibility: 0.7 },   // left index
    { x: 372, y: 225, visibility: 0.7 },   // right index
    { x: 267, y: 228, visibility: 0.6 },   // left thumb
    { x: 373, y: 228, visibility: 0.6 },   // right thumb
    
    // Hip and leg keypoints
    { x: 300, y: 240, visibility: 0.95 },  // left hip (23)
    { x: 340, y: 240, visibility: 0.95 },  // right hip (24)
    { x: 280, y: 320, visibility: 0.9 },   // left knee (25)
    { x: 360, y: 320, visibility: 0.9 },   // right knee (26)
    { x: 270, y: 420, visibility: 0.85 },  // left ankle (27)
    { x: 370, y: 420, visibility: 0.85 },  // right ankle (28)
    { x: 260, y: 440, visibility: 0.75 },  // left heel
    { x: 380, y: 440, visibility: 0.75 },  // right heel
    { x: 275, y: 445, visibility: 0.7 },   // left foot index
    { x: 365, y: 445, visibility: 0.7 },   // right foot index
  ],

  // Analysis timestamp
  timestamp: new Date().toISOString(),
  
  // Video metadata
  videoInfo: {
    duration: 15.5, // seconds
    fps: 30,
    resolution: '1920x1080',
    frameCount: 465
  }
};

// Additional mock data for different analysis scenarios
export const mockAnalysisVariants = {
  // Elite runner profile
  elite: {
    ...mockAnalysisData,
    overallScore: 94,
    cadence: 180,
    contactTime: 210,
    strideLength: 1.52,
    verticalOscillation: 6.1,
    insights: [
      {
        type: 'positive',
        title: 'Elite-Level Cadence',
        description: 'Excellent cadence of 180 SPM demonstrates optimal running efficiency.'
      },
      {
        type: 'positive', 
        title: 'Minimal Ground Contact',
        description: 'Outstanding ground contact time of 210ms shows exceptional running economy.'
      }
    ]
  },

  // Beginner runner profile  
  beginner: {
    ...mockAnalysisData,
    overallScore: 52,
    cadence: 150,
    contactTime: 320,
    strideLength: 1.15,
    verticalOscillation: 12.4,
    insights: [
      {
        type: 'warning',
        title: 'Low Cadence',
        description: 'Cadence of 150 SPM is below optimal. Try for shorter, quicker steps.'
      },
      {
        type: 'warning',
        title: 'Extended Ground Contact',
        description: 'High ground contact time suggests over-striding. Focus on midfoot landing.'
      }
    ]
  }
};