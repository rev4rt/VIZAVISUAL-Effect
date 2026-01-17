
import React, { useEffect, useMemo } from 'react';
import { CameraFilter } from '../types';

interface CameraViewProps {
  isActive: boolean;
  stream: MediaStream | null;
  isMirrored: boolean;
  intensity: number; 
  filterMode?: CameraFilter;
  baseBlur?: number;
  vignette?: number; 
  textureOpacity?: number; 
  textureBlendMode?: string; 
  glowIntensity?: number; 
  glowColor?: string; 
  depthOfField?: number; 
  videoRef: React.RefObject<HTMLVideoElement | null>;
  // New Effect Props
  rgbShift?: number;
  rgbShiftHue?: number;
  grainIntensity?: number;
  scanlineIntensity?: number;
  shakeIntensity?: number;
}

const CameraView: React.FC<CameraViewProps> = ({ 
  isActive, 
  stream, 
  isMirrored, 
  intensity, 
  filterMode = CameraFilter.NONE,
  baseBlur = 0,
  vignette = 0.5,
  textureOpacity = 0.3,
  textureBlendMode = 'overlay',
  glowIntensity = 0.4,
  glowColor = '#8b5cf6',
  depthOfField = 0.3,
  videoRef,
  rgbShift = 0.2,
  rgbShiftHue = 0,
  grainIntensity = 0.1,
  scanlineIntensity = 0.1,
  shakeIntensity = 0.2
}) => {
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const filterId = useMemo(() => `camera-filter-${Math.random().toString(36).substr(2, 9)}`, []);

  if (!isActive) return null;

  // Reactive Values
  const brightness = 0.8 + (intensity * 0.4);
  let contrast = 1.1 + (intensity * 0.5);
  let saturate = 1.0 + (intensity * 2.0);
  const hueRotate = intensity * 30; 
  const scale = 1.0 + (intensity * 0.05); 
  const shake = intensity * 15 * shakeIntensity;
  const rgbOffset = intensity * 20 * (rgbShift || 0);
  
  const reactiveBlur = intensity > 0.8 ? (intensity - 0.8) * 15 : 0;
  const totalBlur = baseBlur + reactiveBlur;

  let extraFilters = '';
  switch (filterMode) {
    case CameraFilter.SEPIA: extraFilters = 'sepia(1)'; break;
    case CameraFilter.GRAYSCALE: extraFilters = 'grayscale(1)'; break;
    case CameraFilter.INVERT: extraFilters = 'invert(1)'; break;
    case CameraFilter.VIVID: saturate += 1.5; contrast += 0.3; break;
    default: break;
  }

  const tintHue = 340 + (intensity * 45); 
  const tintOpacity = 0.05 + (Math.min(intensity, 1) * 0.15);
  const innerRadius = 80 - (vignette * 60); 
  const outerAlpha = 0.2 + (vignette * 0.7) + (intensity * 0.1);
  const bloomAlpha = (glowIntensity * 0.3) + (intensity * glowIntensity * 0.6);
  const dofBlurAmount = (depthOfField || 0) * 40;

  return (
    <div className="absolute inset-0 w-full h-full bg-black pointer-events-none overflow-hidden">
      <svg className="hidden">
        <filter id={filterId}>
          {/* Extract Red Channel */}
          <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red" />
          <feOffset in="red" dx={rgbOffset} dy="0" result="red-offset" />
          {/* Use string for values as React feColorMatrix expectations might be strict */}
          <feColorMatrix in="red-offset" type="hueRotate" values={String(rgbShiftHue)} result="red-tinted" />
          
          {/* Extract Green Channel (Unshifted) */}
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green" />
          
          {/* Extract Blue Channel */}
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue" />
          <feOffset in="blue" dx={-rgbOffset} dy="0" result="blue-offset" />
          {/* Use string for values as React feColorMatrix expectations might be strict */}
          <feColorMatrix in="blue-offset" type="hueRotate" values={String(rgbShiftHue)} result="blue-tinted" />
          
          {/* Composite shifted channels */}
          <feBlend in="red-tinted" in2="green" mode="screen" result="rg" />
          <feBlend in="rg" in2="blue-tinted" mode="screen" />
        </filter>
      </svg>

      <div className="relative w-full h-full bg-zinc-950">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover transition-all duration-75 ease-out"
          style={{ 
            transform: `
              ${isMirrored ? 'scaleX(-1)' : 'scaleX(1)'} 
              scale(${scale}) 
              translate(${(Math.random() - 0.5) * shake}px, ${(Math.random() - 0.5) * shake}px)
            `,
            filter: `
              brightness(${brightness}) 
              contrast(${contrast}) 
              saturate(${saturate}) 
              hue-rotate(${hueRotate}deg)
              ${totalBlur > 0 ? `blur(${totalBlur}px)` : ''}
              ${extraFilters}
              ${rgbOffset > 0.5 ? `url(#${filterId})` : ''}
            `
          }}
        />

        {/* Scanlines Effect */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.03] mix-blend-overlay"
          style={{
            backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))',
            backgroundSize: `100% 4px, 3px 100%`,
            opacity: scanlineIntensity
          }}
        />

        {/* Grain / Noise Effect */}
        <div 
          className="absolute inset-0 pointer-events-none mix-blend-soft-light opacity-5"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            opacity: grainIntensity
          }}
        />

        {/* Depth of Field Blur - Layered mask for smoother transition */}
        <div 
          className="absolute inset-0 pointer-events-none transition-all duration-300"
          style={{
            backdropFilter: `blur(${dofBlurAmount}px)`,
            WebkitBackdropFilter: `blur(${dofBlurAmount}px)`,
            maskImage: 'radial-gradient(circle at center, transparent 10%, black 80%)',
            WebkitMaskImage: 'radial-gradient(circle at center, transparent 10%, black 80%)',
            opacity: (depthOfField || 0) > 0 ? 1 : 0
          }}
        />

        {/* Audio Glow */}
        <div 
          className="absolute inset-0 transition-all duration-75 ease-out"
          style={{ 
            backgroundColor: glowColor,
            mixBlendMode: 'screen',
            opacity: bloomAlpha,
            filter: `blur(${10 + intensity * 40}px)`
          }} 
        />

        {/* Vignette */}
        <div 
          className="absolute inset-0 transition-all duration-300"
          style={{ 
            background: `radial-gradient(circle, transparent ${innerRadius}%, rgba(0,0,0,${outerAlpha}) 100%)`,
          }} 
        />
      </div>
    </div>
  );
};

export default CameraView;
