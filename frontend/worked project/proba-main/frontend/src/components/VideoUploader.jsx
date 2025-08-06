import React, { useCallback, useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Upload, FileVideo, X } from 'lucide-react';
import { useToast } from '../hooks/use-toast';

const VideoUploader = ({ onVideoUpload }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const { toast } = useToast();

  const validateFile = (file) => {
    const validTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/quicktime'];
    const maxSize = 100 * 1024 * 1024; // 100MB

    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid file format",
        description: "Please upload MP4, MOV, or AVI files only",
        variant: "destructive",
      });
      return false;
    }

    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Please upload files smaller than 100MB",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleFileSelect = useCallback((file) => {
    if (validateFile(file)) {
      setSelectedFile(file);
    }
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleFileInput = useCallback((e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const uploadFile = () => {
    if (selectedFile && onVideoUpload) {
      onVideoUpload(selectedFile);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
  };

  return (
    <div className="space-y-4">
      {!selectedFile ? (
        <Card 
          className={`border-2 border-dashed cursor-pointer transition-all ${
            isDragOver 
              ? 'border-blue-400 bg-blue-50' 
              : 'border-slate-300 hover:border-slate-400'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <CardContent className="flex flex-col items-center justify-center py-12 px-6">
            <div className={`p-3 rounded-full mb-4 ${
              isDragOver ? 'bg-blue-100' : 'bg-slate-100'
            }`}>
              <Upload className={`w-8 h-8 ${
                isDragOver ? 'text-blue-500' : 'text-slate-500'
              }`} />
            </div>
            
            <h3 className="text-lg font-semibold text-slate-700 mb-2">
              {isDragOver ? 'Drop your video here' : 'Upload Running Video'}
            </h3>
            
            <p className="text-sm text-slate-500 text-center mb-4">
              Drag and drop your running video here, or click to browse
            </p>
            
            <input
              type="file"
              accept="video/*"
              onChange={handleFileInput}
              className="hidden"
              id="video-upload"
            />
            
            <Button asChild variant="outline">
              <label htmlFor="video-upload" className="cursor-pointer">
                Choose File
              </label>
            </Button>
            
            <p className="text-xs text-slate-400 mt-3 text-center">
              Supported formats: MP4, MOV, AVI (Max 100MB)
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded">
                  <FileVideo className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-slate-700">{selectedFile.name}</p>
                  <p className="text-sm text-slate-500">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFile}
                className="text-slate-500 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <Button onClick={uploadFile} className="w-full mt-4">
              <Upload className="w-4 h-4 mr-2" />
              Upload & Prepare for Analysis
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default VideoUploader;