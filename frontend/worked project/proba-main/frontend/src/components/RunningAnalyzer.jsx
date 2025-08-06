import React, { useState, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Upload, Play, RotateCcw, Activity, Timer, Zap } from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import VideoUploader from './VideoUploader';
import AnalysisResults from './AnalysisResults';
import VideoAnalysisPlayer from './VideoAnalysisPlayer';
import { mockAnalysisData } from '../data/mock';

const RunningAnalyzer = () => {
  const [currentStep, setCurrentStep] = useState('upload');
  const [uploadedVideo, setUploadedVideo] = useState(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [realTimeAnalysis, setRealTimeAnalysis] = useState(null);
  const { toast } = useToast();

  const handleVideoUpload = useCallback((file) => {
    setUploadedVideo(file);
    setCurrentStep('analyze');
    toast({
      title: "Video uploaded successfully",
      description: `Ready to analyze ${file.name}`,
    });
  }, [toast]);

  const handleAnalysisUpdate = useCallback((data) => {
    setRealTimeAnalysis(data);
    // You can process real-time data here for live metrics
  }, []);

  const startAnalysis = useCallback(() => {
    if (!uploadedVideo) return;
    
    setIsAnalyzing(true);
    setCurrentStep('analyzing');
    setAnalysisProgress(0);
    
    // For now, simulate final analysis with mock data
    // In real implementation, this would collect data from VideoAnalysisPlayer
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setIsAnalyzing(false);
          setAnalysisResults(mockAnalysisData);
          setCurrentStep('results');
          toast({
            title: "Analysis complete!",
            description: "Your running technique has been analyzed",
          });
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 300);
  }, [uploadedVideo, toast]);

  const resetAnalysis = useCallback(() => {
    setCurrentStep('upload');
    setUploadedVideo(null);
    setAnalysisProgress(0);
    setAnalysisResults(null);
    setIsAnalyzing(false);
    setRealTimeAnalysis(null);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">
            Running Technique Analyzer
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Upload your running video and get real-time pose analysis with MediaPipe integration, 
            advanced metrics, and AI-powered insights
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4">
            {[
              { id: 'upload', label: 'Upload Video', icon: Upload },
              { id: 'analyze', label: 'Real-Time Analysis', icon: Play },
              { id: 'analyzing', label: 'Processing', icon: Activity },
              { id: 'results', label: 'View Results', icon: Zap }
            ].map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = ['upload', 'analyze', 'analyzing'].indexOf(currentStep) > ['upload', 'analyze', 'analyzing'].indexOf(step.id);
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    isActive 
                      ? 'border-blue-500 bg-blue-500 text-white' 
                      : isCompleted 
                        ? 'border-green-500 bg-green-500 text-white'
                        : 'border-slate-300 bg-white text-slate-400'
                  }`}>
                    <Icon size={20} />
                  </div>
                  <span className={`ml-2 text-sm font-medium ${
                    isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-slate-500'
                  }`}>
                    {step.label}
                  </span>
                  {index < 3 && (
                    <div className={`w-8 h-0.5 mx-4 ${
                      isCompleted ? 'bg-green-500' : 'bg-slate-300'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Upload & Control */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Video Upload
                </CardTitle>
              </CardHeader>
              <CardContent>
                {currentStep === 'upload' && (
                  <VideoUploader onVideoUpload={handleVideoUpload} />
                )}
                
                {(currentStep === 'analyze' || currentStep === 'analyzing' || currentStep === 'results') && uploadedVideo && (
                  <div className="space-y-4">
                    <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                      <p className="text-sm text-green-800">
                        <strong>Loaded:</strong> {uploadedVideo.name}
                      </p>
                      <p className="text-xs text-green-600 mt-1">
                        Size: {(uploadedVideo.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    
                    {currentStep === 'analyze' && (
                      <Button 
                        onClick={startAnalysis} 
                        className="w-full"
                        size="lg"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Generate Final Report
                      </Button>
                    )}

                    {currentStep === 'analyzing' && (
                      <div className="space-y-4">
                        <div className="text-center">
                          <Activity className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-500" />
                          <p className="text-sm text-slate-600">Generating comprehensive analysis...</p>
                        </div>
                        <Progress value={analysisProgress} className="w-full" />
                        <p className="text-xs text-center text-slate-500">
                          {Math.round(analysisProgress)}% Complete
                        </p>
                      </div>
                    )}

                    {currentStep === 'results' && (
                      <Button 
                        onClick={resetAnalysis} 
                        variant="outline" 
                        className="w-full"
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        New Analysis
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Real-time metrics sidebar */}
            {realTimeAnalysis && currentStep === 'analyze' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Live Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm">
                    <div className="flex justify-between">
                      <span>Current Frame:</span>
                      <span className="font-mono">{realTimeAnalysis.frame}</span>
                    </div>
                  </div>
                  
                  {realTimeAnalysis.angles && realTimeAnalysis.angles.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-slate-600 uppercase">Joint Angles</div>
                      {realTimeAnalysis.angles.slice(0, 3).map((angle, idx) => (
                        <div key={idx} className="flex justify-between text-xs">
                          <span>{angle.name}:</span>
                          <Badge 
                            variant={angle.status === 'optimal' ? 'default' : 
                                   angle.status === 'good' ? 'secondary' : 'destructive'}
                            className="text-xs"
                          >
                            {angle.angle}°
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Quick Stats */}
            {analysisResults && currentStep === 'results' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Timer className="w-5 h-5" />
                    Quick Stats
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Overall Score</span>
                    <Badge variant={analysisResults.overallScore >= 80 ? "default" : analysisResults.overallScore >= 60 ? "secondary" : "destructive"}>
                      {analysisResults.overallScore}/100
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Cadence</span>
                    <span className="font-medium">{analysisResults.cadence} SPM</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Avg Contact Time</span>
                    <span className="font-medium">{analysisResults.contactTime}ms</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Analysis Results */}
          <div className="lg:col-span-2">
            {currentStep === 'analyze' && uploadedVideo ? (
              <VideoAnalysisPlayer 
                videoFile={uploadedVideo} 
                onAnalysisUpdate={handleAnalysisUpdate}
              />
            ) : currentStep === 'results' && analysisResults ? (
              <Tabs defaultValue="overview" className="space-y-4">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="metrics">Metrics</TabsTrigger>
                  <TabsTrigger value="video">Video Analysis</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview">
                  <AnalysisResults data={analysisResults} />
                </TabsContent>
                
                <TabsContent value="metrics">
                  <AnalysisResults data={analysisResults} view="detailed" />
                </TabsContent>
                
                <TabsContent value="video">
                  {uploadedVideo && (
                    <VideoAnalysisPlayer 
                      videoFile={uploadedVideo} 
                      onAnalysisUpdate={handleAnalysisUpdate}
                    />
                  )}
                </TabsContent>
              </Tabs>
            ) : (
              <Card className="h-96 flex items-center justify-center">
                <div className="text-center text-slate-500">
                  <Upload className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                  <p className="text-lg">Upload a video to start real-time analysis</p>
                  <p className="text-sm mt-2">MediaPipe pose detection • Real-time joint tracking</p>
                  <p className="text-xs mt-1 text-slate-400">Supported formats: MP4, MOV, AVI</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RunningAnalyzer;