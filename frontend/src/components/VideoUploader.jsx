import React, { useCallback, useState } from 'react';
// import { Card, CardContent } from './ui/card'; // Removed
// import { Button } from './ui/button'; // Removed
import { Upload, FileVideo, X } from 'lucide-react';
// import { useToast } from '../hooks/use-toast'; // Removed
import { useLanguage } from '../contexts/LanguageContext'; // Import useLanguage hook

const VideoUploader = ({ onVideoUpload }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  // const { toast } = useToast(); // Removed
  const { t } = useLanguage(); // Use the translation hook

  const validateFile = useCallback((file) => {
    const validTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/quicktime'];
    const maxSize = 100 * 1024 * 1024; // 100MB

    if (!validTypes.includes(file.type)) {
      // toast({
      //   title: t("Invalid file format"),
      //   description: t("Please upload MP4, MOV, or AVI files only"),
      //   variant: "destructive",
      // });
      return false;
    }

    if (file.size > maxSize) {
      // toast({
      //   title: t("File too large"),
      //   description: t("Please upload files smaller than 100MB"),
      //   variant: "destructive",
      // });
      return false;
    }

    return true;
  }, []); // Removed toast from dependencies

  const handleFileSelect = useCallback((file) => {
    if (validateFile(file)) {
      setSelectedFile(file);
    }
  }, [validateFile]);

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
        <div 
          className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-all duration-300 
            ${isDragOver 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-slate-300 hover:border-slate-400'
          } cursor-pointer`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className={`p-4 rounded-full transition-all duration-300 
              ${isDragOver ? 'bg-blue-100' : 'bg-slate-100'
            }`}>
              <Upload className={`w-10 h-10 transition-all duration-300 
                ${isDragOver ? 'text-blue-600' : 'text-slate-500'
              }`} />
            </div>
            
            <h3 className="text-xl font-semibold text-slate-800">
              {isDragOver ? t('Drop your video here') : t('Upload Running Video')}
            </h3>
            
            <p className="text-sm text-slate-600">
              {t('Drag and drop your running video here, or click to browse')}
            </p>
            
            <input
              type="file"
              accept="video/*"
              onChange={handleFileInput}
              className="hidden"
              id="video-upload"
            />
            
            <label htmlFor="video-upload" className="inline-flex items-center justify-center px-6 py-3 border border-slate-300 rounded-md shadow-sm text-base font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 cursor-pointer">
              {t('Choose File')}
            </label>
            
            <p className="text-xs text-slate-500 mt-2">
              {t('Supported formats: MP4, MOV, AVI (Max 100MB)')}
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileVideo className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-slate-800">{selectedFile.name}</p>
                <p className="text-sm text-slate-600">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} {t('MB')}
                </p>
              </div>
            </div>
            <button
              onClick={clearFile}
              className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition duration-200 ease-in-out"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <button onClick={uploadFile} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition duration-200 ease-in-out shadow-md">
            <Upload className="w-5 h-5 mr-3" />
            {t('Upload & Prepare for Analysis')}
          </button>
        </div>
      )}
    </div>
  );
};

export default VideoUploader;