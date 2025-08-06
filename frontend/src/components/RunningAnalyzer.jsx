import React, { useState, useCallback } from 'react';
// import { Card, CardContent, CardHeader, CardTitle } from './ui/card'; // Removed
// import { Button } from './ui/button'; // Removed
// import { Progress } from './ui/progress'; // Removed
// import { Badge } from './ui/badge'; // Removed
// import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'; // Removed
import { Upload, Play, RotateCcw, Activity, Timer, Zap } from 'lucide-react';
// import { useToast } from '../hooks/use-toast'; // Removed
import VideoUploader from './VideoUploader';
import AnalysisResults from './AnalysisResults';
import VideoAnalysisPlayer from './VideoAnalysisPlayer';
// import { mockAnalysisData } from '../data/mock'; // Remove mock data import
import { useLanguage } from '../contexts/LanguageContext'; // Import useLanguage hook

const RunningAnalyzer = () => {
  const [currentStep, setCurrentStep] = useState('upload');
  const [uploadedVideo, setUploadedVideo] = useState(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisResults, setAnalysisResults] = useState(null); // Will now store real analysis data
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [realTimeAnalysis, setRealTimeAnalysis] = useState(null); // Live data from player
  const [fullAnalysisDataHistory, setFullAnalysisDataHistory] = useState([]); // New state to store all frames' analysis
  const [resultsView, setResultsView] = useState('overview'); // New state for managing results view tabs
  // const { toast } = useToast(); // Removed
  const { t, language, setLanguage } = useLanguage(); // Get the translation function and language setter

  console.log(`RunningAnalyzer: Current language is ${language}. Translated title: ${t('Running Technique Analyzer')}`);

  const handleVideoUpload = useCallback((file) => {
    setUploadedVideo(file);
    setCurrentStep('analyze');
    // toast({
    //   title: t("Video uploaded successfully"),
    //   description: t(`Ready to analyze ${file.name}`),
    // });
  }, [t]); // Removed toast from dependencies

  const handleAnalysisUpdate = useCallback((data) => {
    setRealTimeAnalysis(data);
    setFullAnalysisDataHistory(prevHistory => [...prevHistory, data]); // Accumulate all data
  }, []);

  const startAnalysis = useCallback(() => {
    if (!uploadedVideo) return;
    
    setIsAnalyzing(true);
    setCurrentStep('analyzing');
    setAnalysisProgress(0);
    setFullAnalysisDataHistory([]); // Clear history on new analysis start
    
    // The actual analysis will be driven by VideoAnalysisPlayer.
    // This component will wait for the onAnalysisComplete callback.
    // toast({
    //   title: t("Starting analysis..."),
    //   description: t("Please wait while your video is being processed."),
    // });

  }, [uploadedVideo, t]); // Removed toast from dependencies

  const handleAnalysisComplete = useCallback((finalDataHistory) => {
    console.log("handleAnalysisComplete called with data:", finalDataHistory);
    setIsAnalyzing(false);

    // Calculate final metrics from accumulated data
    const totalCadence = finalDataHistory.reduce((sum, entry) => sum + (entry.cadence || 0), 0);
    const avgCadence = finalDataHistory.length > 0 ? Math.round(totalCadence / finalDataHistory.length) : 0;

    const totalLeftContact = finalDataHistory.reduce((sum, entry) => sum + (entry.leftFootContactTime || 0), 0);
    const avgLeftContact = finalDataHistory.length > 0 ? Math.round(totalLeftContact / finalDataHistory.length) : 0;

    const totalRightContact = finalDataHistory.reduce((sum, entry) => sum + (entry.rightFootContactTime || 0), 0);
    const avgRightContact = finalDataHistory.length > 0 ? Math.round(totalRightContact / finalDataHistory.length) : 0;

    // For joint angles, you might want to average angles for specific joints over time, or analyze their variance.
    // For simplicity, let's just take angles from the last frame for now, or consider a more sophisticated average.
    const lastFrameAngles = finalDataHistory[finalDataHistory.length - 1]?.angles || [];

    setAnalysisResults({
      overallScore: Math.floor(Math.random() * 40) + 60, // Placeholder, needs real calculation
      cadence: avgCadence, 
      leftFootContactTime: avgLeftContact, 
      rightFootContactTime: avgRightContact,
      detailedAngles: lastFrameAngles, // Using angles from last frame for now
      insights: [], // Placeholder for now
      recommendations: [], // Placeholder for now
      strideLength: t('N/A'),
      verticalOscillation: t('N/A'),
      groundContactBalance: t('N/A'),
      flightTime: t('N/A'),
    });
    setCurrentStep('results');
    setFullAnalysisDataHistory([]); // Clear history after calculating final results
    // toast({
    //   title: t("Analysis complete!"),
    //   description: t("Your running technique has been analyzed"),
    // });
  }, [t]); // Removed toast from dependencies

  const resetAnalysis = useCallback(() => {
    setCurrentStep('upload');
    setUploadedVideo(null);
    setAnalysisProgress(0);
    setAnalysisResults(null);
    setIsAnalyzing(false);
    setRealTimeAnalysis(null);
    setFullAnalysisDataHistory([]); // Clear history on reset
    setResultsView('overview'); // Reset results view on new analysis
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12 relative">
          <h1 className="text-5xl font-extrabold text-slate-900 mb-4">
            {t('Running Technique Analyzer')}
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-8">
            {t('Upload your running video and get real-time pose analysis with MediaPipe integration, advanced metrics, and AI-powered insights')}
          </p>

          {/* Language Toggle Button */}
          <div className="absolute top-0 right-0 mt-4 mr-4">
            <button 
              className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-2 px-4 rounded-full text-sm shadow"
              onClick={() => setLanguage(language === 'en' ? 'ru' : 'en')}
            >
              {language === 'en' ? 'RU' : 'EN'}
            </button>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-12">
          <div className="flex items-center space-x-2">
            {[
              { id: 'upload', label: t('Upload Video'), icon: Upload },
              { id: 'analyze', label: t('Real-Time Analysis'), icon: Play },
              { id: 'analyzing', label: t('Processing'), icon: Activity },
              { id: 'results', label: t('View Results'), icon: Zap }
            ].map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = ['analyze', 'analyzing', 'results'].indexOf(currentStep) >= ['upload', 'analyze', 'analyzing'].indexOf(step.id);
              
              return (
                <React.Fragment key={step.id}>
                  <div className="flex flex-col items-center">
                    <div className={`flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300 
                      ${isActive 
                        ? 'bg-blue-600 text-white shadow-lg' 
                        : isCompleted 
                          ? 'bg-green-500 text-white shadow-lg'
                          : 'bg-slate-200 text-slate-500'
                    }`}>
                      <Icon size={24} />
                    </div>
                    <span className={`mt-2 text-sm font-medium whitespace-nowrap 
                      ${isActive ? 'text-blue-700' : isCompleted ? 'text-green-700' : 'text-slate-600'
                    }`}>
                      {step.label}
                    </span>
                  </div>
                  {index < 3 && (
                    <div className={`flex-1 h-0.5 mx-2 md:mx-4 transition-all duration-300 
                      ${isCompleted ? 'bg-green-500' : 'bg-slate-300'
                    }`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Upload & Control */}
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Upload className="w-6 h-6 text-blue-600" />
                {t('Video Upload')}
              </h2>
              
              {currentStep === 'upload' && (
                <VideoUploader onVideoUpload={handleVideoUpload} />
              )}
              
              {(currentStep === 'analyze' || currentStep === 'analyzing' || currentStep === 'results') && uploadedVideo && (
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 text-left">
                    <p className="text-sm text-blue-800 font-medium">
                      <strong>{t('Loaded:')}</strong> {uploadedVideo.name}
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      {t('Size:')} {(uploadedVideo.size / 1024 / 1024).toFixed(2)} {t('MB')}
                    </p>
                  </div>
                  
                  {currentStep === 'analyze' && (
                    <button 
                      onClick={startAnalysis} 
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition duration-200 ease-in-out shadow-md"
                    >
                      <Play className="w-5 h-5 mr-3" />
                      {t('Generate Final Report')}
                    </button>
                  )}

                  {currentStep === 'analyzing' && (
                    <div className="space-y-4 text-center py-4">
                      <Activity className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-500" />
                      <p className="text-lg text-slate-700 font-semibold">{t('Generating comprehensive analysis...')}</p>
                      <progress value={analysisProgress} max="100" className="w-full h-2 bg-slate-200 rounded-full overflow-hidden [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:bg-blue-500 [&::-moz-progress-bar]:bg-blue-500" />
                      <p className="text-sm text-slate-600 mt-2">
                        {Math.round(analysisProgress)}% {t('Complete')}
                      </p>
                    </div>
                  )}

                  {currentStep === 'results' && (
                    <button 
                      onClick={resetAnalysis} 
                      className="w-full bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-3 px-4 rounded-lg flex items-center justify-center transition duration-200 ease-in-out shadow-md"
                    >
                      <RotateCcw className="w-5 h-5 mr-3" />
                      {t('New Analysis')}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Real-time metrics sidebar */}
            {realTimeAnalysis && currentStep === 'analyze' && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Activity className="w-6 h-6 text-green-600" />
                  {t('Live Metrics')}
                </h2>
                <div className="space-y-4">
                  <div className="text-base text-slate-700">
                    <div className="flex justify-between items-center py-2 border-b border-slate-200 last:border-b-0">
                      <span>{t('Current Frame:')}</span>
                      <span className="font-mono text-slate-900 text-lg">{realTimeAnalysis.frame}</span>
                    </div>
                  </div>
                  
                  {realTimeAnalysis.angles && realTimeAnalysis.angles.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('Joint Angles')}</p>
                      {realTimeAnalysis.angles.slice(0, 3).map((angle, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm">
                          <span className="text-slate-700">{t(angle.name)}:</span>
                          <span 
                            className={`px-3 py-1 rounded-full text-xs font-semibold 
                            ${angle.status === 'optimal' ? 'bg-green-100 text-green-800' : 
                                   angle.status === 'goodStatus' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}
                          > 
                            {angle.angle}°
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Quick Stats */}
            {analysisResults && currentStep === 'results' && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Timer className="w-6 h-6 text-purple-600" />
                  {t('Quick Stats')}
                </h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-slate-200">
                    <span className="text-base text-slate-700">{t('Overall Score')}</span>
                    <span className={`px-4 py-1 rounded-full text-sm font-semibold ${analysisResults.overallScore >= 80 ? 'bg-green-100 text-green-800' : 
                                   analysisResults.overallScore >= 60 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                      {analysisResults.overallScore}/{t('100')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-200">
                    <span className="text-base text-slate-700">{t('Cadence')}</span>
                    <span className="font-semibold text-slate-900">{analysisResults.cadence} {t('steps per minute')}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-200">
                    <span className="text-base text-slate-700">{t('Avg Contact Time')}</span>
                    <span className="font-semibold text-slate-900">{t('N/A')}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Analysis Results / Video Player */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-6">
            {(currentStep === 'analyze' || currentStep === 'analyzing') && uploadedVideo ? (
              <VideoAnalysisPlayer 
                videoFile={uploadedVideo} 
                onAnalysisUpdate={handleAnalysisUpdate}
                onAnalysisComplete={handleAnalysisComplete}
                onAnalysisProgress={setAnalysisProgress} // Pass progress handler
              />
            ) : currentStep === 'results' && analysisResults ? (
              <div className="space-y-6">
                <div className="flex justify-start border-b border-slate-200">
                  <button 
                    className={`py-3 px-6 text-lg font-semibold -mb-px border-b-2 transition duration-200 ease-in-out 
                      ${resultsView === 'overview' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    onClick={() => setResultsView('overview')}
                  >{t('Overview')}</button>
                  <button 
                    className={`py-3 px-6 text-lg font-semibold -mb-px border-b-2 transition duration-200 ease-in-out 
                      ${resultsView === 'metrics' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    onClick={() => setResultsView('metrics')}
                  >{t('Metrics')}</button>
                  <button 
                    className={`py-3 px-6 text-lg font-semibold -mb-px border-b-2 transition duration-200 ease-in-out 
                      ${resultsView === 'video-analysis' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    onClick={() => setResultsView('video-analysis')}
                  >{t('Video Analysis')}</button>
                </div>
                
                <div className="pt-4">
                  {resultsView === 'overview' && (
                    <AnalysisResults data={analysisResults} view="overview" />
                  )}
                  
                  {resultsView === 'metrics' && (
                    <AnalysisResults data={analysisResults} view="detailed" />
                  )}
                  
                  {resultsView === 'video-analysis' && (
                    uploadedVideo ? (
                      <VideoAnalysisPlayer 
                        videoFile={uploadedVideo} 
                        onAnalysisUpdate={handleAnalysisUpdate}
                      />
                    ) : (
                      <div className="text-center text-slate-500 py-8">
                        <p>{t('No video selected for analysis.')}</p>
                      </div>
                    )
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center bg-slate-50 rounded-lg border-2 border-dashed border-slate-300 p-8 text-center">
                <div className="text-slate-500">
                  <Upload className="w-20 h-20 mx-auto mb-6 text-slate-400" />
                  <p className="text-xl font-semibold mb-2">{t('Upload a video to start real-time analysis')}</p>
                  <p className="text-base text-slate-600 mb-1">{t('MediaPipe pose detection • Real-time joint tracking')}</p>
                  <p className="text-sm text-slate-500">{t('Supported formats: MP4, MOV, AVI')}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RunningAnalyzer;