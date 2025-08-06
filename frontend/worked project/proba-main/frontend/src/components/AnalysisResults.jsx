import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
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

const AnalysisResults = ({ data, view = "overview" }) => {
  if (!data) return null;

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadge = (score) => {
    if (score >= 80) return "default";
    if (score >= 60) return "secondary";
    return "destructive";
  };

  if (view === "detailed") {
    return (
      <div className="space-y-6">
        {/* Advanced Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Advanced Running Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-600">Cadence</span>
                  <Timer className="w-4 h-4 text-slate-500" />
                </div>
                <p className="text-2xl font-bold text-slate-800">{data.cadence}</p>
                <p className="text-xs text-slate-500">steps per minute</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-600">Contact Time</span>
                  <Zap className="w-4 h-4 text-slate-500" />
                </div>
                <p className="text-2xl font-bold text-slate-800">{data.contactTime}</p>
                <p className="text-xs text-slate-500">milliseconds</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-600">Stride Length</span>
                  <TrendingUp className="w-4 h-4 text-slate-500" />
                </div>
                <p className="text-2xl font-bold text-slate-800">{data.strideLength}</p>
                <p className="text-xs text-slate-500">meters</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-600">Vertical Oscillation</span>
                  <Activity className="w-4 h-4 text-slate-500" />
                </div>
                <p className="text-2xl font-bold text-slate-800">{data.verticalOscillation}</p>
                <p className="text-xs text-slate-500">centimeters</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-600">Ground Contact Balance</span>
                  <Target className="w-4 h-4 text-slate-500" />
                </div>
                <p className="text-2xl font-bold text-slate-800">{data.groundContactBalance}</p>
                <p className="text-xs text-slate-500">L/R ratio</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-600">Flight Time</span>
                  <Zap className="w-4 h-4 text-slate-500" />
                </div>
                <p className="text-2xl font-bold text-slate-800">{data.flightTime}</p>
                <p className="text-xs text-slate-500">milliseconds</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Joint Angle Analysis */}
        <Card>
          <CardHeader>
            <CardTitle>Joint Angle Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.jointAngles.map((joint, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">{joint.name}</span>
                  <Badge variant={getScoreBadge(joint.score)}>
                    {joint.score}/100
                  </Badge>
                </div>
                <Progress value={joint.score} className="h-2" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                  <span>Current: {joint.current}°</span>
                  <span>Optimal: {joint.optimal}°</span>
                  <span>Deviation: ±{joint.deviation}°</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Overall Running Form Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-4">
            <div className={`text-6xl font-bold ${getScoreColor(data.overallScore)}`}>
              {data.overallScore}
            </div>
            <p className="text-slate-600">out of 100</p>
            <Progress value={data.overallScore} className="h-3" />
            
            <div className="flex justify-center space-x-4 mt-4">
              <Badge variant={getScoreBadge(data.overallScore)} className="px-4 py-1">
                {data.overallScore >= 80 ? 'Excellent' : 
                 data.overallScore >= 60 ? 'Good' : 'Needs Improvement'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="w-5 h-5" />
            Key Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.insights.map((insight, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 rounded-lg bg-slate-50">
              {insight.type === 'positive' ? (
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
              ) : insight.type === 'warning' ? (
                <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5" />
              ) : (
                <Info className="w-5 h-5 text-blue-500 mt-0.5" />
              )}
              <div>
                <p className="text-sm font-medium text-slate-700">{insight.title}</p>
                <p className="text-xs text-slate-600 mt-1">{insight.description}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Improvement Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.recommendations.map((rec, index) => (
            <div key={index} className="p-3 border border-slate-200 rounded-lg">
              <h4 className="font-medium text-slate-700 mb-1">{rec.category}</h4>
              <p className="text-sm text-slate-600">{rec.suggestion}</p>
              <div className="flex items-center mt-2">
                <span className="text-xs text-slate-500">Priority: </span>
                <Badge 
                  variant={rec.priority === 'High' ? 'destructive' : rec.priority === 'Medium' ? 'secondary' : 'outline'}
                  className="ml-1 text-xs"
                >
                  {rec.priority}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalysisResults;