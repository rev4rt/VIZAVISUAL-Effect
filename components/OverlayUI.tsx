
import React from 'react';
import { Camera, CameraOff, Mic, MicOff, Settings, Zap, Layers, Activity, Hexagon } from 'lucide-react';
import { VisualMode } from '../types';

interface OverlayUIProps {
  isCameraActive: boolean;
  isMicActive: boolean;
  visualMode: VisualMode;
  onToggleCamera: () => void;
  onToggleMic: () => void;
  onModeChange: (mode: VisualMode) => void;
}

const OverlayUI: React.FC<OverlayUIProps> = ({
  isCameraActive,
  isMicActive,
  visualMode,
  onToggleCamera,
  onToggleMic,
  onModeChange
}) => {
  const modes = [
    { id: VisualMode.NEON_WAVES, label: 'Neon Waves', icon: <Activity size={18} /> },
    { id: VisualMode.PARTICLES, label: 'Starfield', icon: <Zap size={18} /> },
    { id: VisualMode.GEOMETRIC, label: 'Sacred Geometry', icon: <Hexagon size={18} /> },
    { id: VisualMode.AI_FLUID, label: 'Fluid Pulse', icon: <Layers size={18} /> },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 md:p-10">
      {/* Top Header */}
      <div className="flex justify-between items-start">
        <div className="pointer-events-auto">
          <h2 className="text-2xl font-black tracking-tighter text-white/90 drop-shadow-lg">
            VIBEVISION <span className="text-purple-500 underline decoration-2 underline-offset-4">AI</span>
          </h2>
          <p className="text-xs font-mono uppercase tracking-[0.3em] text-white/40 mt-1">
            v2.5.0-FLUID-ENGINE
          </p>
        </div>

        <div className="flex gap-4 pointer-events-auto">
          <button 
            onClick={onToggleCamera}
            className={`p-3 rounded-2xl backdrop-blur-md transition-all ${isCameraActive ? 'bg-white/10 text-white' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}
          >
            {isCameraActive ? <Camera size={20} /> : <CameraOff size={20} />}
          </button>
          <button 
            onClick={onToggleMic}
            className={`p-3 rounded-2xl backdrop-blur-md transition-all ${isMicActive ? 'bg-white/10 text-white' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}
          >
            {isMicActive ? <Mic size={20} /> : <MicOff size={20} />}
          </button>
        </div>
      </div>

      {/* Center is now empty as requested */}
      <div className="flex-grow" />

      {/* Bottom Controls */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex gap-2 pointer-events-auto overflow-x-auto pb-2 no-scrollbar max-w-full">
          {modes.map((m) => (
            <button
              key={m.id}
              onClick={() => onModeChange(m.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                visualMode === m.id 
                  ? 'bg-white text-black scale-105 shadow-xl shadow-white/10' 
                  : 'bg-black/40 text-white/60 hover:bg-black/60 hover:text-white backdrop-blur-md border border-white/5'
              }`}
            >
              {m.icon}
              {m.label}
            </button>
          ))}
        </div>

        <div className="pointer-events-auto flex items-center gap-4 text-xs font-mono text-white/40">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isMicActive ? 'bg-green-500 animate-pulse' : 'bg-gray-600'}`} />
            AUDIO {isMicActive ? 'ACTIVE' : 'OFF'}
          </div>
          <div className="w-px h-4 bg-white/10" />
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isCameraActive ? 'bg-blue-500 animate-pulse' : 'bg-gray-600'}`} />
            VISION {isCameraActive ? 'LOCKED' : 'OFF'}
          </div>
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.5s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default OverlayUI;
