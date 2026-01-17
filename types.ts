
export interface AudioData {
  frequencyData: Uint8Array;
  byteFrequencyData: Uint8Array;
  volume: number;
}

export enum VisualMode {
  PARTICLES = 'PARTICLES',
  NEON_WAVES = 'NEON_WAVES',
  GEOMETRIC = 'GEOMETRIC',
  AI_FLUID = 'AI_FLUID'
}

export interface AppState {
  isCameraActive: boolean;
  isMicActive: boolean;
  visualMode: VisualMode;
  isSettingsOpen: boolean;
}
