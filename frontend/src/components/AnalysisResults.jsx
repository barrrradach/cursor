import React from 'react';
// import { Card, CardContent, CardHeader, CardTitle } from './ui/card'; // Removed
// import { Badge } from './ui/badge'; // Removed
// import { Progress } from './ui/progress'; // Removed
import { 
  Activity, 
  Timer, 
  Zap, 
  Target, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext'; // Import useLanguage hook

const AnalysisResults = ({ data, view = "overview" }) => {
  const { t } = useLanguage(); // Use the translation hook

  if (!data) return null;

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadge = (score) => {
    if (score >= 80) return "bg-green-200 text-green-800";
    if (score >= 60) return "bg-yellow-200 text-yellow-800";
    return "bg-red-200 text-red-800";
  };

  if (view === "detailed") {
    return (
      <div className="space-y-8">
        {/* Advanced Metrics */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Activity className="w-6 h-6 text-blue-600" />
            {t('Advanced Running Metrics')}
          </h2>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-600">{t('Cadence')}</span>
                  <Timer className="w-5 h-5 text-slate-500" />
                </div>
                <p className="text-3xl font-bold text-slate-800">{data.cadence || 0}</p>
                <p className="text-xs text-slate-500">{t('steps per minute')}</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-600">{t('Left Foot Contact Time')}</span>
                  <Zap className="w-5 h-5 text-slate-500" />
                </div>
                <p className="text-3xl font-bold text-slate-800">{data.leftFootContactTime || 0}</p>
                <p className="text-xs text-slate-500">{t('milliseconds')}</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-600">{t('Right Foot Contact Time')}</span>
                  <Zap className="w-5 h-5 text-slate-500" />
                </div>
                <p className="text-3xl font-bold text-slate-800">{data.rightFootContactTime || 0}</p>
                <p className="text-xs text-slate-500">{t('milliseconds')}</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-600">{t('Stride Length')}</span>
                  <TrendingUp className="w-5 h-5 text-slate-500" />
                </div>
                <p className="text-3xl font-bold text-slate-800">{data.strideLength || t('N/A')}</p>
                <p className="text-xs text-slate-500">{t('meters')}</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-600">{t('Vertical Oscillation')}</span>
                  <Activity className="w-5 h-5 text-slate-500" />
                </div>
                <p className="text-3xl font-bold text-slate-800">{data.verticalOscillation || t('N/A')}</p>
                <p className="text-xs text-slate-500">{t('centimeters')}</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-600">{t('Ground Contact Balance')}</span>
                  <Target className="w-5 h-5 text-slate-500" />
                </div>
                <p className="text-3xl font-bold text-slate-800">{data.groundContactBalance || t('N/A')}</p>
                <p className="text-xs text-slate-500">{t('L/R ratio')}</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-600">{t('Flight Time')}</span>
                  <Zap className="w-5 h-5 text-slate-500" />
                </div>
                <p className="text-3xl font-bold text-slate-800">{data.flightTime || t('N/A')}</p>
                <p className="text-xs text-slate-500">{t('milliseconds')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Joint Angle Analysis */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Target className="w-6 h-6 text-green-600" />{t('Joint Angle Analysis')}
          </h2>
          <div className="space-y-4">
            {data.detailedAngles && data.detailedAngles.map((joint, index) => (
              <div key={index} className="space-y-2 p-3 bg-slate-50 rounded-lg shadow-sm">
                <div className="flex justify-between items-center">
                  <span className="text-base font-medium text-slate-700">{t(joint.name)}</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getScoreBadge(joint.score)}`}>
                    {joint.score}/{t('100')}
                  </span>
                </div>
                <progress value={joint.score} max="100" className="w-full h-2 bg-slate-200 rounded-full overflow-hidden [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:bg-blue-500 [&::-moz-progress-bar]:bg-blue-500" />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-slate-600">
                  <span>{t('Current:')} <span className="font-medium text-slate-800">{joint.current}{t('°')}</span></span>
                  <span>{t('Optimal:')} <span className="font-medium text-slate-800">{joint.optimal}{t('°')}</span></span>
                  <span>{t('Deviation:')} <span className="font-medium text-slate-800">±{joint.deviation}{t('°')}</span></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Overall Score */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Target className="w-6 h-6 text-purple-600" />
          {t('Overall Running Form Score')}
        </h2>
        <div className="text-center space-y-6 py-4">
          <div className={`text-7xl font-extrabold ${getScoreColor(data.overallScore)}`}>
            {data.overallScore}
          </div>
          <p className="text-xl text-slate-600">{t('out of 100')}</p>
          <progress value={data.overallScore} max="100" className="w-full h-3 bg-slate-200 rounded-full overflow-hidden [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:bg-purple-500 [&::-moz-progress-bar]:bg-purple-500" />
          
          <div className="flex justify-center space-x-4 mt-6">
            <span className={`px-6 py-2 rounded-full text-lg font-semibold ${getScoreBadge(data.overallScore)}`}>
              {data.overallScore >= 80 ? t('Excellent') : 
               data.overallScore >= 60 ? t('GoodStatus') : t('Needs Improvement')}
            </span>
          </div>
        </div>
      </div>

      {/* Key Insights */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Info className="w-6 h-6 text-orange-600" />
          {t('Key Insights')}
        </h2>
        <div className="space-y-4">
          {data.insights && data.insights.map((insight, index) => (
            <div key={index} className="flex items-start space-x-4 p-4 rounded-lg bg-slate-50 shadow-sm">
              {insight.type === 'positive' ? (
                <CheckCircle className="w-6 h-6 text-green-500 mt-0.5 flex-shrink-0" />
              ) : insight.type === 'warning' ? (
                <AlertTriangle className="w-6 h-6 text-yellow-500 mt-0.5 flex-shrink-0" />
              ) : (
                <Info className="w-6 h-6 text-blue-500 mt-0.5 flex-shrink-0" />
              )}
              <div>
                <p className="text-base font-medium text-slate-800">{t(insight.title)}</p>
                <p className="text-sm text-slate-600 mt-1">{t(insight.description)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-teal-600" />
          {t('Improvement Recommendations')}
        </h2>
        <div className="space-y-4">
          {data.recommendations && data.recommendations.map((rec, index) => (
            <div key={index} className="p-4 border border-slate-200 rounded-lg bg-slate-50 shadow-sm">
              <h4 className="font-semibold text-slate-800 mb-2">{t(rec.category)}</h4>
              <p className="text-sm text-slate-700">{t(rec.suggestion)}</p>
              <div className="flex items-center mt-3">
                <span className="text-sm text-slate-600 font-medium">{t('Priority:')} </span>
                <span 
                  className={`ml-2 text-xs px-3 py-1 rounded-full font-semibold 
                    ${rec.priority === 'High' ? 'bg-red-100 text-red-800' : rec.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-slate-100 text-slate-600'}`}
                >
                  {t(rec.priority)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalysisResults;