import React from "react";
import './App.css';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RunningAnalyzer from './components/RunningAnalyzer';
// import { Toaster } from './components/ui/toaster'; // Removed import
import { LanguageProvider } from './contexts/LanguageContext'; // Import LanguageProvider

function App() {
  console.log("App component rendered. LanguageProvider is wrapped.");
  return (
    <LanguageProvider> {/* Wrap the entire application with LanguageProvider */}
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RunningAnalyzer />} />
          </Routes>
        </BrowserRouter>
        {/* <Toaster /> */}{/* Removed Toaster component */}
      </div>
    </LanguageProvider>
  );
}

export default App;
