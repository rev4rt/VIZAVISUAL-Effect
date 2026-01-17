
import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Play } from 'lucide-react';
import AudioVisualizer from './components/AudioVisualizer';
import OverlayUI from './components/OverlayUI';
import CameraView from './components/CameraView';
import { VisualMode, CameraFilter, ParticleScheme } from './types';

const App: React.FC = () => {
  const [isMicActive, setIsMicActive] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isMirrored, setIsMirrored] = useState(true);
  const [visualMode, setVisualMode] = useState<VisualMode>(VisualMode.NEON_WAVES);
  const [cameraFilter, setCameraFilter] = useState<CameraFilter>(CameraFilter.NONE);
  const [cameraBlur, setCameraBlur] = useState(0);
  const [cameraVignette, setCameraVignette] = useState(0.5);
  const [cameraTextureOpacity, setCameraTextureOpacity] = useState(0.3);
  const [cameraTextureBlendMode, setCameraTextureBlendMode] = useState<string>('overlay');
  const [cameraGlowIntensity, setCameraGlowIntensity] = useState(0.4);
  const [cameraGlowColor, setCameraGlowColor] = useState('#8b5cf6');
  const [cameraReactivity, setCameraReactivity] = useState(1.0);
  const [cameraDepthOfField, setCameraDepthOfField] = useState(0.3);
  const [sensitivity, setSensitivity] = useState(1.0);
  const [particleBaseSpeed, setParticleBaseSpeed] = useState(1.0);
  const [particleScheme, setParticleScheme] = useState<ParticleScheme>(ParticleScheme.RAINBOW);
  const [audioIntensity, setAudioIntensity] = useState(0);
  
  const [rgbShift, setRgbShift] = useState(0.2);
  const [rgbShiftHue, setRgbShiftHue] = useState(0);
  const [grainIntensity, setGrainIntensity] = useState(0.05);
  const [scanlineIntensity, setScanlineIntensity] = useState(0.05);
  const [shakeIntensity, setShakeIntensity] = useState(0.2);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  
  const mainVideoRef = useRef<HTMLVideoElement | null>(null);
  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const startMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: { width: { ideal: 1920 }, height: { ideal: 1080 } }
      });
      streamRef.current = stream;
      setIsMicActive(true);
      setIsCameraActive(true);

      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      
      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateIntensity = () => {
        analyser.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        setAudioIntensity(average / 128);
        animationFrameRef.current = requestAnimationFrame(updateIntensity);
      };
      updateIntensity();
    } catch (err) {
      console.error("Error accessing media devices:", err);
      alert("Please allow microphone and camera access to begin the experience.");
    }
  };

  const stopMedia = () => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(console.error);
    }
    setIsMicActive(false);
    setIsCameraActive(false);
    streamRef.current = null;
    audioContextRef.current = null;
    analyserRef.current = null;
    setAudioIntensity(0);
  };

  const toggleCamera = async () => {
    if (!streamRef.current) return;
    const videoTrack = streamRef.current.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      setIsCameraActive(videoTrack.enabled);
    }
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans text-white">
      <CameraView 
        isActive={isCameraActive} 
        stream={streamRef.current} 
        isMirrored={isMirrored} 
        intensity={audioIntensity * sensitivity * cameraReactivity}
        filterMode={cameraFilter}
        baseBlur={cameraBlur}
        vignette={cameraVignette}
        textureOpacity={cameraTextureOpacity}
        textureBlendMode={cameraTextureBlendMode}
        glowIntensity={cameraGlowIntensity}
        glowColor={cameraGlowColor}
        depthOfField={cameraDepthOfField}
        videoRef={mainVideoRef}
        rgbShift={rgbShift}
        rgbShiftHue={rgbShiftHue}
        grainIntensity={grainIntensity}
        scanlineIntensity={scanlineIntensity}
        shakeIntensity={shakeIntensity}
      />

      <AudioVisualizer 
        analyser={analyserRef.current} 
        mode={visualMode} 
        sensitivity={sensitivity}
        particleBaseSpeed={particleBaseSpeed}
        particleScheme={particleScheme}
        isCameraActive={isCameraActive}
        canvasRef={mainCanvasRef}
      />

      <OverlayUI 
        isMicActive={isMicActive}
        isCameraActive={isCameraActive}
        isMirrored={isMirrored}
        visualMode={visualMode}
        cameraFilter={cameraFilter}
        cameraBlur={cameraBlur}
        cameraVignette={cameraVignette}
        textureOpacity={cameraTextureOpacity}
        textureBlendMode={cameraTextureBlendMode}
        glowIntensity={cameraGlowIntensity}
        glowColor={cameraGlowColor}
        cameraReactivity={cameraReactivity}
        cameraDepthOfField={cameraDepthOfField}
        sensitivity={sensitivity}
        particleBaseSpeed={particleBaseSpeed}
        particleScheme={particleScheme}
        rgbShift={rgbShift}
        rgbShiftHue={rgbShiftHue}
        grainIntensity={grainIntensity}
        scanlineIntensity={scanlineIntensity}
        shakeIntensity={shakeIntensity}
        onSensitivityChange={setSensitivity}
        onParticleBaseSpeedChange={setParticleBaseSpeed}
        onParticleSchemeChange={setParticleScheme}
        onBlurChange={setCameraBlur}
        onVignetteChange={setCameraVignette}
        onTextureOpacityChange={setCameraTextureOpacity}
        onTextureBlendModeChange={setCameraTextureBlendMode}
        onGlowIntensityChange={setCameraGlowIntensity}
        onGlowColorChange={setCameraGlowColor}
        onCameraReactivityChange={setCameraReactivity}
        onCameraDepthOfFieldChange={setCameraDepthOfField}
        onRgbShiftChange={setRgbShift}
        onRgbShiftHueChange={setRgbShiftHue}
        onGrainChange={setGrainIntensity}
        onScanlineChange={setScanlineIntensity}
        onShakeChange={setShakeIntensity}
        onToggleMic={() => isMicActive ? stopMedia() : startMedia()}
        onToggleCamera={toggleCamera}
        onToggleFlip={() => setIsMirrored(!isMirrored)}
        onModeChange={setVisualMode}
        onFilterChange={setCameraFilter}
      />

      {!isMicActive && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black transition-all duration-700">
          <div className="text-center p-8 max-w-lg">
            <div className="mb-10 flex justify-center">
              <div className="w-20 h-20 bg-gradient-to-tr from-purple-600 to-pink-500 rounded-[2.5rem] flex items-center justify-center animate-pulse rotate-12">
                <WhiteSparkles size={40} className="text-white" />
              </div>
            </div>
            <h1 className="text-7xl font-black mb-6 tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40">
              VIBEVISION
            </h1>
            <p className="text-white/30 text-xs mb-12 leading-relaxed font-bold uppercase tracking-[0.4em]">
              Real-time Audiovisual Engine
            </p>
            <button 
              onClick={startMedia}
              className="px-14 py-5 bg-white text-black font-black rounded-3xl hover:scale-105 active:scale-95 transition-all flex items-center gap-4 mx-auto shadow-2xl shadow-white/10"
            >
              <Play size={20} fill="currentColor" />
              BEGIN SESSION
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Simple wrapper to fix icon naming if necessary
const WhiteSparkles = (props: any) => <Sparkles {...props} />;

export default App;
