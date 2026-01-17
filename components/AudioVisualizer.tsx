
import React, { useRef, useEffect } from 'react';
import { VisualMode } from '../types';

interface AudioVisualizerProps {
  analyser: AnalyserNode | null;
  mode: VisualMode;
  isCameraActive: boolean;
}

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ analyser, mode, isCameraActive }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Fixed error: Expected 1 arguments, but got 0. Added undefined as initial value.
  const animationFrameRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    const bufferLength = analyser?.frequencyBinCount || 0;
    const dataArray = new Uint8Array(bufferLength);

    const particles: any[] = [];
    const createParticles = () => {
      for (let i = 0; i < 100; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 5 + 1,
          speedX: Math.random() * 3 - 1.5,
          speedY: Math.random() * 3 - 1.5,
          color: `hsla(${Math.random() * 360}, 70%, 60%, 0.8)`
        });
      }
    };
    createParticles();

    const render = () => {
      if (analyser) {
        analyser.getByteFrequencyData(dataArray);
      } else {
        // Fallback fake data if no mic
        for(let i=0; i<dataArray.length; i++) dataArray[i] = 0;
      }

      // Calculate average volume
      const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      const volMultiplier = average / 128;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (mode === VisualMode.PARTICLES) {
        particles.forEach((p, i) => {
          const freqIndex = i % dataArray.length;
          const freqValue = dataArray[freqIndex] / 255;
          
          p.x += p.speedX * (1 + freqValue * 10);
          p.y += p.speedY * (1 + freqValue * 10);

          if (p.x > canvas.width) p.x = 0;
          if (p.x < 0) p.x = canvas.width;
          if (p.y > canvas.height) p.y = 0;
          if (p.y < 0) p.y = canvas.height;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 + freqValue * 5), 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${(p.x / canvas.width) * 360}, 80%, 70%, ${0.2 + freqValue})`;
          ctx.fill();
        });
      } else if (mode === VisualMode.NEON_WAVES) {
        const barWidth = (canvas.width / bufferLength) * 2.5;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const barHeight = (dataArray[i] / 255) * canvas.height * 0.7;
          
          const hue = (i / bufferLength) * 360 + (Date.now() / 50) % 360;
          ctx.fillStyle = `hsla(${hue}, 80%, 60%, 0.6)`;
          
          // Draw wave from center
          ctx.fillRect(x, (canvas.height - barHeight) / 2, barWidth, barHeight);
          
          // Glow effect
          ctx.shadowBlur = 15;
          ctx.shadowColor = `hsla(${hue}, 80%, 60%, 0.8)`;
          
          x += barWidth + 1;
        }
        ctx.shadowBlur = 0;
      } else if (mode === VisualMode.GEOMETRIC) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) * 0.5 * (1 + volMultiplier * 0.5);

        ctx.strokeStyle = `hsla(${Date.now() / 20 % 360}, 100%, 70%, 0.8)`;
        ctx.lineWidth = 2 + volMultiplier * 10;
        
        ctx.beginPath();
        for (let i = 0; i < bufferLength; i++) {
            const angle = (i / bufferLength) * Math.PI * 2;
            const amp = dataArray[i] / 255 * 100;
            const x = centerX + Math.cos(angle) * (radius + amp);
            const y = centerY + Math.sin(angle) * (radius + amp);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();

        // Inner polygon
        ctx.beginPath();
        for (let i = 0; i < bufferLength; i += 10) {
            const angle = (i / bufferLength) * Math.PI * 2;
            const amp = dataArray[i] / 255 * 50;
            const x = centerX + Math.cos(angle) * (radius * 0.5 - amp);
            const y = centerY + Math.sin(angle) * (radius * 0.5 - amp);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = `hsla(${(Date.now() / 20 + 180) % 360}, 100%, 50%, 0.5)`;
        ctx.stroke();
      } else if (mode === VisualMode.AI_FLUID) {
        // Fluid simulation-like effect using frequency data to distort a grid
        const cols = 20;
        const rows = 20;
        const cellW = canvas.width / cols;
        const cellH = canvas.height / rows;

        for(let r=0; r<rows; r++) {
            for(let c=0; c<cols; c++) {
                const index = (r * cols + c) % bufferLength;
                const val = dataArray[index] / 255;
                const offset = val * 50;
                
                ctx.fillStyle = `hsla(${(val * 360) + (Date.now()/100) % 360}, 60%, 40%, ${0.1 + val * 0.5})`;
                ctx.beginPath();
                ctx.roundRect(
                    c * cellW + offset, 
                    r * cellH + offset, 
                    cellW * (0.5 + val), 
                    cellH * (0.5 + val),
                    10
                );
                ctx.fill();
            }
        }
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [analyser, mode]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};

export default AudioVisualizer;
