
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Mic, MicOff, CameraOff, Settings, Sparkles, Play, Pause } from 'lucide-react';
import CameraView from './components/CameraView';
import AudioVisualizer from './components/AudioVisualizer';
import OverlayUI from './components/OverlayUI';
import { VisualMode } from './types';
import { GoogleGenAI } from "@google/genai";

const App: React.FC = () => {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isMicActive, setIsMicActive] = useState(false);
  const [visualMode, setVisualMode] = useState<VisualMode>(VisualMode.NEON_WAVES);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [aiInsight, setAiInsight] = useState<string>("Initializing VibeVision AI...");
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      streamRef.current = stream;
      setIsCameraActive(true);
      setIsMicActive(true);

      // Setup Audio
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      
      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;

      analyzeVibe();
    } catch (err) {
      console.error("Error accessing media devices:", err);
      alert("Please allow camera and microphone access to use this app.");
    }
  };

  const stopMedia = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    setIsCameraActive(false);
    setIsMicActive(false);
    streamRef.current = null;
    audioContextRef.current = null;
    analyserRef.current = null;
  };

  const analyzeVibe = async () => {
    // Small Gemini hook to describe the "vibe" of the current mode
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Describe a poetic visual "vibe" for an audio-reactive animation mode called ${visualMode}. Keep it under 15 words.`,
      });
      if (response.text) {
        setAiInsight(response.text);
      }
    } catch (e) {
      setAiInsight("Synchronizing rhythms with light...");
    }
  };

  useEffect(() => {
    if (isCameraActive || isMicActive) {
      analyzeVibe();
    }
  }, [visualMode]);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans text-white">
      {/* Background Camera Layer */}
      <CameraView isActive={isCameraActive} stream={streamRef.current} />

      {/* Visualizer Overlay Layer */}
      <AudioVisualizer 
        analyser={analyserRef.current} 
        mode={visualMode} 
        isCameraActive={isCameraActive}
      />

      {/* User Interface */}
      <OverlayUI 
        isCameraActive={isCameraActive}
        isMicActive={isMicActive}
        visualMode={visualMode}
        onToggleCamera={() => isCameraActive ? stopMedia() : startMedia()}
        onToggleMic={() => setIsMicActive(!isMicActive)}
        onModeChange={setVisualMode}
      />

      {/* Initial Entry Overlay */}
      {!isCameraActive && !isMicActive && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md transition-all duration-700">
          <div className="text-center p-8 max-w-lg">
            <div className="mb-6 flex justify-center">
              <div className="w-24 h-24 bg-gradient-to-tr from-purple-600 to-pink-500 rounded-full flex items-center justify-center animate-pulse">
                <Sparkles size={48} className="text-white" />
              </div>
            </div>
            <h1 className="text-5xl font-black mb-4 tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-300">
              VIBEVISION AI
            </h1>
            <p className="text-gray-400 text-lg mb-8 leading-relaxed">
              Transform your voice and music into an immersive visual dance. Grant access to your camera and mic to begin.
            </p>
            <button 
              onClick={startMedia}
              className="px-10 py-4 bg-white text-black font-bold rounded-full hover:scale-105 active:scale-95 transition-transform flex items-center gap-3 mx-auto shadow-2xl shadow-purple-500/20"
            >
              <Play size={20} fill="currentColor" />
              START THE VIBE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
