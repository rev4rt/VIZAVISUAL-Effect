
import React, { useRef, useEffect } from 'react';
import { VisualMode, ParticleScheme } from '../types';

interface AudioVisualizerProps {
  analyser: AnalyserNode | null;
  mode: VisualMode;
  sensitivity: number;
  particleBaseSpeed: number;
  particleScheme: ParticleScheme;
  isCameraActive: boolean;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

type ParticleShape = 'circle' | 'square' | 'triangle';

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  hue: number;
  shape: ParticleShape;
  rotation: number;
  rotationSpeed: number;
}

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ 
  analyser, 
  mode, 
  sensitivity, 
  particleBaseSpeed, 
  particleScheme,
  isCameraActive,
  canvasRef
}) => {
  const animationFrameRef = useRef<number | undefined>(undefined);
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    const numParticles = 300;
    const initialParticles: Particle[] = [];
    const shapes: ParticleShape[] = ['circle', 'square', 'triangle'];
    for (let i = 0; i < numParticles; i++) {
      initialParticles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 2 + 1,
        speedX: Math.random() * 1.5 - 0.75,
        speedY: Math.random() * 1.5 - 0.75,
        hue: Math.random() * 360,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.1
      });
    }
    particlesRef.current = initialParticles;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;
    
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    const bufferLength = analyser?.frequencyBinCount || 256;
    const dataArray = new Uint8Array(bufferLength);
    const timeDataArray = new Uint8Array(bufferLength);

    const getWeightedFreq = (percent: number, data: Uint8Array) => {
      const centerIdx = percent * (data.length - 1);
      const windowSize = 3; 
      const start = Math.max(0, Math.floor(centerIdx - windowSize));
      const end = Math.min(data.length - 1, Math.ceil(centerIdx + windowSize));
      let sum = 0;
      let weightSum = 0;
      for (let i = start; i <= end; i++) {
        const weight = 1 / (1 + Math.abs(i - centerIdx));
        sum += data[i] * weight;
        weightSum += weight;
      }
      return weightSum > 0 ? sum / weightSum / 255 : 0;
    };

    const render = () => {
      if (analyser) {
        analyser.getByteFrequencyData(dataArray);
        analyser.getByteTimeDomainData(timeDataArray);
      } else {
        dataArray.fill(0);
        timeDataArray.fill(128);
      }

      const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      const volMultiplier = (average / 128) * sensitivity;
      const now = Date.now();

      // Clear or Fade based on mode
      if (mode === VisualMode.PARTICLES || mode === VisualMode.AI_FLUID) {
        ctx.fillStyle = mode === VisualMode.AI_FLUID ? 'rgba(0, 0, 0, 0.04)' : 'rgba(0, 0, 0, 0.15)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }

      if (mode === VisualMode.PARTICLES) {
        particlesRef.current.forEach((p, i) => {
          const freqIndex = Math.floor((i / particlesRef.current.length) * dataArray.length);
          const freqValue = (dataArray[freqIndex] / 255) * sensitivity;
          p.x += p.speedX * particleBaseSpeed * (1 + freqValue * 20);
          p.y += p.speedY * particleBaseSpeed * (1 + freqValue * 20);
          p.rotation += p.rotationSpeed * (1 + freqValue * 10);
          if (p.x > canvas.width) p.x = 0; if (p.x < 0) p.x = canvas.width;
          if (p.y > canvas.height) p.y = 0; if (p.y < 0) p.y = canvas.height;
          const dynamicSize = p.size * (1 + freqValue * 12);
          let dynamicHue: number; let saturation = 100; let lightness = 75;
          switch(particleScheme) {
            case ParticleScheme.OCEAN: dynamicHue = 180 + ((p.hue + now / 100) % 80); break;
            case ParticleScheme.FIRE: dynamicHue = (p.hue + now / 100) % 50; break;
            case ParticleScheme.CYBER: dynamicHue = 280 + ((p.hue + now / 100) % 70); break;
            case ParticleScheme.NEON: dynamicHue = 60 + ((p.hue + now / 100) % 90); break;
            case ParticleScheme.MONOCHROME: dynamicHue = 0; saturation = 0; lightness = 90; break;
            default: dynamicHue = (p.hue + (now / 30)) % 360;
          }
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation);
          ctx.beginPath();
          ctx.fillStyle = `hsla(${dynamicHue}, ${saturation}%, ${lightness}%, ${Math.min(1, 0.4 + freqValue)})`;
          ctx.shadowBlur = freqValue * 25; ctx.shadowColor = ctx.fillStyle;
          if (p.shape === 'circle') ctx.arc(0, 0, dynamicSize, 0, Math.PI * 2);
          else if (p.shape === 'square') ctx.rect(-dynamicSize, -dynamicSize, dynamicSize * 2, dynamicSize * 2);
          else if (p.shape === 'triangle') { ctx.moveTo(0, -dynamicSize * 1.2); ctx.lineTo(dynamicSize, dynamicSize); ctx.lineTo(-dynamicSize, dynamicSize); ctx.closePath(); }
          ctx.fill(); ctx.restore();
        });
        ctx.shadowBlur = 0;
      } else if (mode === VisualMode.NEON_WAVES) {
        const barWidth = (canvas.width / bufferLength) * 1.5;
        const centerX = canvas.width / 2; const centerY = canvas.height / 2;
        ctx.shadowBlur = 20 * sensitivity;
        for (let i = 0; i < bufferLength; i++) {
          const barHeight = (dataArray[i] / 255) * canvas.height * 0.6 * sensitivity;
          const hue = (i / bufferLength) * 360 + (now / 40) % 360;
          ctx.fillStyle = `hsla(${hue}, 90%, 65%, 0.8)`;
          ctx.shadowColor = `hsla(${hue}, 90%, 65%, 1)`;
          const xOffset = i * (barWidth + 2);
          ctx.fillRect(centerX + xOffset, centerY - barHeight / 2, barWidth, barHeight);
          ctx.fillRect(centerX - xOffset - barWidth, centerY - barHeight / 2, barWidth, barHeight);
        }
        ctx.shadowBlur = 0;
      } else if (mode === VisualMode.GEOMETRIC) {
        const centerX = canvas.width / 2; const centerY = canvas.height / 2;
        const baseRadius = Math.min(centerX, centerY) * 0.4;
        const radius = baseRadius * (1 + volMultiplier * 0.5);
        ctx.strokeStyle = `hsla(${(now / 30) % 360}, 100%, 75%, 0.9)`;
        ctx.lineWidth = 3 + volMultiplier * 12; ctx.shadowBlur = 15 * sensitivity; ctx.shadowColor = ctx.strokeStyle as string;
        ctx.beginPath();
        for (let i = 0; i <= bufferLength; i++) {
          const angle = (i / bufferLength) * Math.PI * 2;
          const amp = (dataArray[i % bufferLength] / 255) * (baseRadius * 0.6) * sensitivity;
          const r = radius + amp;
          const x = centerX + Math.cos(angle) * r;
          const y = centerY + Math.sin(angle) * r;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.stroke(); ctx.shadowBlur = 0;
      } else if (mode === VisualMode.ORBITAL) {
        const centerX = canvas.width / 2; const centerY = canvas.height / 2;
        const numRings = 6;
        for (let j = 0; j < numRings; j++) {
          const freqRange = dataArray.slice(j * 10, (j + 1) * 10);
          const ringVol = (freqRange.reduce((a, b) => a + b, 0) / freqRange.length / 255) * sensitivity;
          const radius = (Math.min(centerX, centerY) * 0.2) + (j * 40) + (ringVol * 50);
          const hue = (j * 40 + now / 50) % 360;
          ctx.strokeStyle = `hsla(${hue}, 100%, 70%, ${0.2 + ringVol * 0.8})`;
          ctx.lineWidth = 2 + ringVol * 20; ctx.shadowBlur = ringVol * 30; ctx.shadowColor = ctx.strokeStyle as string;
          ctx.beginPath(); ctx.arc(centerX, centerY, radius, (now / 1000) * (j + 1), (now / 1000) * (j + 1) + Math.PI * 1.5); ctx.stroke();
        }
        ctx.shadowBlur = 0;
      } else if (mode === VisualMode.KALEIDOSCOPE) {
        const centerX = canvas.width / 2; const centerY = canvas.height / 2;
        const sides = 8; const slice = (Math.PI * 2) / sides;
        ctx.save(); ctx.translate(centerX, centerY);
        for (let s = 0; s < sides; s++) {
          ctx.rotate(slice); ctx.save();
          if (s % 2 === 1) { ctx.scale(1, -1); }
          ctx.beginPath();
          for (let i = 0; i < 20; i++) {
            const val = (dataArray[i * 4] / 255) * sensitivity;
            const x = i * 20; const y = Math.sin(now / 500 + i) * 50 + val * 100;
            const hue = (i * 10 + now / 50) % 360;
            ctx.fillStyle = `hsla(${hue}, 100%, 70%, 0.6)`;
            ctx.fillRect(x, y, 10 + val * 20, 10 + val * 20);
          }
          ctx.restore();
        }
        ctx.restore();
      } else if (mode === VisualMode.WAVEFORM) {
        const sliceWidth = canvas.width * 1.0 / bufferLength; let x = 0;
        const hue = (now / 30) % 360;
        ctx.lineWidth = 3; ctx.strokeStyle = `hsla(${hue}, 100%, 65%, 0.9)`;
        ctx.beginPath();
        for (let i = 0; i < bufferLength; i++) {
          const v = (timeDataArray[i] / 128.0) - 1.0; 
          const y = (v * sensitivity * canvas.height / 2.5) + (canvas.height / 2);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.stroke();
      } else if (mode === VisualMode.WAVE_MOTION) {
        const layers = 5;
        for (let l = 0; l < layers; l++) {
          const hue = (l * 40 + now / 100) % 360;
          ctx.beginPath(); ctx.moveTo(0, canvas.height);
          for (let x = 0; x <= canvas.width; x += 20) {
            const timeOffset = now / 1000;
            const localFreq = getWeightedFreq(x / canvas.width, dataArray) * sensitivity;
            const yOffset = Math.sin(x * 0.01 + timeOffset + l) * 50;
            const y = canvas.height - (l * 100) - yOffset - localFreq * 150;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(canvas.width, canvas.height); ctx.closePath();
          ctx.fillStyle = `hsla(${hue}, 80%, 50%, 0.5)`; ctx.fill();
        }
      } else if (mode === VisualMode.AI_FLUID) {
        // AI Fluid mode: High-performance flow field ribbons
        const t = now / 2000;
        particlesRef.current.forEach((p, i) => {
          const nx = p.x * 0.002;
          const ny = p.y * 0.002;
          // Simulated noise using multiple sine waves
          const angle = Math.sin(nx + t) * Math.cos(ny - t) * Math.PI * 4 + 
                        Math.sin(nx * 0.5 - t * 0.3) * Math.PI * 2;
          
          const freqValue = getWeightedFreq(i / particlesRef.current.length, dataArray) * sensitivity;
          const speed = (0.5 + freqValue * 15) * particleBaseSpeed;
          
          p.x += Math.cos(angle) * speed;
          p.y += Math.sin(angle) * speed;

          if (p.x > canvas.width) p.x = 0; if (p.x < 0) p.x = canvas.width;
          if (p.y > canvas.height) p.y = 0; if (p.y < 0) p.y = canvas.height;

          const hue = (p.hue + now / 50) % 360;
          ctx.fillStyle = `hsla(${hue}, 80%, 60%, ${0.1 + freqValue * 0.5})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1 + freqValue * 5, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (mode === VisualMode.CYBER_GRID) {
        const centerX = canvas.width / 2;
        const horizon = canvas.height * 0.4;
        const gridZ = (now * 0.1 * particleBaseSpeed) % 100;
        const hue = (now / 40) % 360;
        
        ctx.strokeStyle = `hsla(${hue}, 100%, 70%, 0.4)`;
        ctx.lineWidth = 1;
        
        // Vertical perspective lines
        for (let x = -canvas.width; x <= canvas.width * 2; x += 100) {
          ctx.beginPath();
          ctx.moveTo(x, canvas.height);
          ctx.lineTo(centerX + (x - centerX) * 0.1, horizon);
          ctx.stroke();
        }
        
        // Horizontal pulsing lines
        for (let z = 0; z < 20; z++) {
          const posZ = (z * 50 - gridZ);
          if (posZ < 0) continue;
          const y = horizon + (canvas.height - horizon) * (posZ / 1000);
          const freqVal = dataArray[Math.floor((z / 20) * bufferLength)] / 255 * sensitivity;
          const yOffset = freqVal * 50;
          
          ctx.lineWidth = 1 + freqVal * 5;
          ctx.strokeStyle = `hsla(${hue}, 100%, 70%, ${Math.max(0, 1 - posZ / 1000)})`;
          ctx.beginPath();
          ctx.moveTo(0, y - yOffset);
          ctx.lineTo(canvas.width, y - yOffset);
          ctx.stroke();
        }
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [analyser, mode, sensitivity, particleBaseSpeed, particleScheme, canvasRef]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ mixBlendMode: isCameraActive ? 'screen' : 'normal' }}
    />
  );
};

export default AudioVisualizer;
