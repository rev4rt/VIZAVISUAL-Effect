
import React, { useRef, useEffect } from 'react';

interface CameraViewProps {
  isActive: boolean;
  stream: MediaStream | null;
}

const CameraView: React.FC<CameraViewProps> = ({ isActive, stream }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ${isActive ? 'opacity-40' : 'opacity-0'}`}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover filter grayscale contrast-125 brightness-75 scale-x-[-1]"
      />
      {/* Decorative Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/60 pointer-events-none" />
    </div>
  );
};

export default CameraView;
