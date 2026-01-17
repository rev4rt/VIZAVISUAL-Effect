
import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Camera, CameraOff, FlipHorizontal, Zap, Activity, Hexagon, Eye, EyeOff, Sliders, Disc, Maximize, Waves, Settings2, Sun, X, Tv, Radio, Wind, Sparkles, Focus, Palette, LayoutGrid, Droplets } from 'lucide-react';
import { VisualMode, CameraFilter, ParticleScheme } from '../types';

interface OverlayUIProps {
  isMicActive: boolean;
  isCameraActive: boolean;
  isMirrored: boolean;
  visualMode: VisualMode;
  cameraFilter: CameraFilter;
  cameraBlur: number;
  cameraVignette: number;
  textureOpacity: number;
  textureBlendMode: string;
  glowIntensity: number;
  glowColor: string;
  cameraReactivity: number;
  cameraDepthOfField: number;
  sensitivity: number;
  particleBaseSpeed: number;
  particleScheme: ParticleScheme;
  rgbShift: number;
  rgbShiftHue: number;
  grainIntensity: number;
  scanlineIntensity: number;
  shakeIntensity: number;
  onSensitivityChange: (value: number) => void;
  onParticleBaseSpeedChange: (value: number) => void;
  onParticleSchemeChange: (value: ParticleScheme) => void;
  onBlurChange: (value: number) => void;
  onVignetteChange: (value: number) => void;
  onTextureOpacityChange: (value: number) => void;
  onTextureBlendModeChange: (value: string) => void;
  onGlowIntensityChange: (value: number) => void;
  onGlowColorChange: (value: string) => void;
  onCameraReactivityChange: (value: number) => void;
  onCameraDepthOfFieldChange: (value: number) => void;
  onRgbShiftChange: (value: number) => void;
  onRgbShiftHueChange: (value: number) => void;
  onGrainChange: (value: number) => void;
  onScanlineChange: (value: number) => void;
  onShakeChange: (value: number) => void;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onToggleFlip: () => void;
  onModeChange: (mode: VisualMode) => void;
  onFilterChange: (filter: CameraFilter) => void;
}

const MODES = [
  { id: VisualMode.NEON_WAVES, label: 'Waves', icon: <Activity size={16} /> },
  { id: VisualMode.PARTICLES, label: 'Particles', icon: <Zap size={16} /> },
  { id: VisualMode.GEOMETRIC, label: 'Geometry', icon: <Hexagon size={16} /> },
  { id: VisualMode.AI_FLUID, label: 'Fluid', icon: <Droplets size={16} /> },
  { id: VisualMode.CYBER_GRID, label: 'Grid', icon: <LayoutGrid size={16} /> },
  { id: VisualMode.ORBITAL, label: 'Orbital', icon: <Disc size={16} /> },
  { id: VisualMode.KALEIDOSCOPE, label: 'Scope', icon: <Maximize size={16} /> },
  { id: VisualMode.WAVEFORM, label: 'Waveform', icon: <Waves size={16} /> },
  { id: VisualMode.WAVE_MOTION, label: 'Motion', icon: <Wind size={16} /> },
];

const FILTERS = [
  { id: CameraFilter.NONE, label: 'Clean' },
  { id: CameraFilter.VIVID, label: 'Vivid' },
  { id: CameraFilter.GRAYSCALE, label: 'B&W' },
];

const GLOW_COLORS = [
  { label: 'Violet', value: '#8b5cf6' },
  { label: 'Blue', value: '#3b82f6' },
  { label: 'Green', value: '#22c55e' },
  { label: 'Red', value: '#ef4444' },
];

const OverlayUI: React.FC<OverlayUIProps> = ({
  isMicActive,
  isCameraActive,
  isMirrored,
  visualMode,
  cameraFilter,
  glowIntensity,
  glowColor,
  cameraReactivity,
  cameraDepthOfField,
  sensitivity,
  rgbShift,
  rgbShiftHue,
  grainIntensity,
  scanlineIntensity,
  shakeIntensity,
  onSensitivityChange,
  onGlowIntensityChange,
  onGlowColorChange,
  onCameraReactivityChange,
  onCameraDepthOfFieldChange,
  onRgbShiftChange,
  onRgbShiftHueChange,
  onGrainChange,
  onScanlineChange,
  onShakeChange,
  onToggleMic,
  onToggleCamera,
  onToggleFlip,
  onModeChange,
  onFilterChange
}) => {
  const [isUiVisible, setIsUiVisible] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key.toLowerCase() === 'm') {
        const nextIndex = (MODES.findIndex(m => m.id === visualMode) + 1) % MODES.length;
        onModeChange(MODES[nextIndex].id);
      }
      if (e.key.toLowerCase() === 'f') onToggleFlip();
      if (e.key.toLowerCase() === 'h') setIsUiVisible(prev => !prev);
      if (e.key.toLowerCase() === 's') setIsSettingsOpen(prev => !prev);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visualMode, onModeChange, onToggleFlip]);

  const SliderField = ({ label, value, min, max, step, onChange, icon: Icon }: any) => {
    const percentage = ((value - min) / (max - min)) * 100;
    return (
      <div className="flex flex-col gap-1 w-full group">
        <div className="flex justify-between items-center text-[9px] font-black text-white/30 uppercase tracking-widest px-0.5 group-hover:text-white/50 transition-colors">
          <div className="flex items-center gap-1">{Icon && <Icon size={10} />}<span>{label}</span></div>
          <span className="font-mono">{Math.round(value * (max <= 5 ? 100 : 1))}{max <= 5 ? '%' : ''}</span>
        </div>
        <div className="relative flex items-center h-3">
          <input 
            type="range" min={min} max={max} step={step} value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="fluid-range w-full h-1 bg-white/5 rounded-full appearance-none cursor-pointer outline-none transition-all"
            style={{ background: `linear-gradient(to right, rgba(255,255,255,0.4) ${percentage}%, rgba(255,255,255,0.05) ${percentage}%)` }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-end p-4 md:p-8 lg:p-12">
      <div className={`flex flex-col gap-4 w-full max-w-[280px] transition-all duration-700 cubic-bezier(0.16, 1, 0.3, 1) origin-bottom-left ${isUiVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none translate-y-4'}`}>
        
        {isSettingsOpen && (
          <div className="bg-black/80 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-6 flex flex-col gap-6 shadow-2xl pointer-events-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Visual Engine Tuning</span>
              <button onClick={() => setIsSettingsOpen(false)} className="text-white/20 hover:text-white hover:bg-white/5 p-2 rounded-full transition-all"><X size={16}/></button>
            </div>

            <div className="flex flex-col gap-5 max-h-[400px] overflow-y-auto pr-1 no-scrollbar">
              <div className="flex flex-col gap-3">
                <span className="text-[8px] font-black text-white/20 uppercase tracking-[0.2em]">Engine</span>
                <SliderField label="Gain" icon={Sliders} value={sensitivity} min={0.1} max={3} step={0.1} onChange={onSensitivityChange} />
                <SliderField label="Reactivity" icon={Zap} value={cameraReactivity} min={0} max={3} step={0.1} onChange={onCameraReactivityChange} />
              </div>
              
              <div className="flex flex-col gap-3">
                <span className="text-[8px] font-black text-white/20 uppercase tracking-[0.2em]">Visual FX</span>
                <SliderField label="RGB Shift" icon={Tv} value={rgbShift} min={0} max={1} step={0.01} onChange={onRgbShiftChange} />
                <SliderField label="Shift Color" icon={Palette} value={rgbShiftHue} min={0} max={360} step={1} onChange={onRgbShiftHueChange} />
                <SliderField label="Grain" icon={Radio} value={grainIntensity} min={0} max={0.5} step={0.01} onChange={onGrainChange} />
                <SliderField label="Scanlines" icon={Activity} value={scanlineIntensity} min={0} max={0.3} step={0.01} onChange={onScanlineChange} />
                <SliderField label="Depth of Field" icon={Focus} value={cameraDepthOfField} min={0} max={1} step={0.01} onChange={onCameraDepthOfFieldChange} />
                <SliderField label="Bloom" icon={Sun} value={glowIntensity} min={0} max={1} step={0.01} onChange={onGlowIntensityChange} />
                <SliderField label="Shake" icon={Sparkles} value={shakeIntensity} min={0} max={1} step={0.01} onChange={onShakeChange} />
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <div className="flex items-center justify-between"><span className="text-[8px] font-black text-white/20 uppercase tracking-[0.2em]">Atmosphere</span>
                  <div className="flex gap-2">{GLOW_COLORS.map(c => (<button key={c.value} onClick={() => onGlowColorChange(c.value)} className={`w-4 h-4 rounded-full transition-all ${glowColor === c.value ? 'scale-125 ring-2 ring-white/30 border border-white' : 'opacity-20 hover:opacity-100'}`} style={{ backgroundColor: c.value }} />))}</div>
                </div>
                <div className="flex gap-1">{FILTERS.map(f => (<button key={f.id} onClick={() => onFilterChange(f.id)} className={`flex-1 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${cameraFilter === f.id ? 'bg-white text-black' : 'bg-white/5 text-white/30 hover:text-white'}`}>{f.label}</button>))}</div>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3 pointer-events-auto">
          <div className="flex bg-black/60 backdrop-blur-3xl p-1.5 rounded-full border border-white/5 shadow-2xl items-center gap-1">
            <button onClick={onToggleMic} className={`p-3 rounded-full transition-all hover:bg-white/5 ${isMicActive ? 'text-purple-400' : 'text-red-500/40'}`} title="Mic">
              {isMicActive ? <Mic size={18} /> : <MicOff size={18} />}
            </button>
            <button onClick={onToggleCamera} className={`p-3 rounded-full transition-all hover:bg-white/5 ${isCameraActive ? 'text-blue-400' : 'text-red-500/40'}`} title="Cam">
              {isCameraActive ? <Camera size={18} /> : <CameraOff size={18} />}
            </button>
            <button onClick={onToggleFlip} className={`p-3 rounded-full transition-all hover:bg-white/5 ${isMirrored ? 'text-blue-200' : 'text-white/20'}`} title="Mirror Flip">
              <FlipHorizontal size={18} />
            </button>
            <button onClick={() => setIsSettingsOpen(!isSettingsOpen)} className={`p-3 rounded-full transition-all ${isSettingsOpen ? 'bg-white text-black shadow-lg scale-110' : 'text-white/40 hover:text-white'}`} title="Session Tune">
              <Settings2 size={18} />
            </button>
          </div>

          <div className="flex-1 flex overflow-x-auto no-scrollbar gap-2 p-1 items-center">
            {MODES.map((m) => (
              <button key={m.id} onClick={() => onModeChange(m.id)} className={`flex items-center justify-center min-w-[42px] h-[42px] rounded-full transition-all duration-500 border group/mode ${visualMode === m.id ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.4)] scale-110' : 'bg-black/40 text-white/20 hover:text-white backdrop-blur-3xl border-white/5'}`}>
                <span className={`transition-transform duration-300 ${visualMode === m.id ? 'scale-110' : 'group-hover/mode:scale-110'}`}>{m.icon}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 text-[7px] font-black text-white/10 tracking-[0.4em] uppercase px-6 select-none">
          <span>STATUS: LIVE</span>
          <span className="ml-auto opacity-20">VIBEVISION ENGINE // REAL-TIME FEEDBACK V1.5</span>
        </div>
      </div>

      <div className="absolute top-8 right-8 pointer-events-auto">
        <button onClick={() => setIsUiVisible(!isUiVisible)} className="p-4 rounded-full bg-black/20 hover:bg-white/10 text-white/10 hover:text-white transition-all backdrop-blur-md border border-white/5 group shadow-xl">
          {isUiVisible ? <EyeOff size={18} className="group-hover:scale-110 transition-transform" /> : <Eye size={18} className="group-hover:scale-110 transition-transform" />}
        </button>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .fluid-range::-webkit-slider-thumb { -webkit-appearance: none; height: 12px; width: 12px; border-radius: 50%; background: #ffffff; cursor: pointer; border: 2px solid #000; transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .fluid-range:hover::-webkit-slider-thumb { transform: scale(1.4); }
      `}</style>
    </div>
  );
};

export default OverlayUI;
