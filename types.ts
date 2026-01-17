
export interface AudioData {
  frequencyData: Uint8Array;
  byteFrequencyData: Uint8Array;
  volume: number;
}

export enum VisualMode {
  PARTICLES = 'PARTICLES',
  NEON_WAVES = 'NEON_WAVES',
  GEOMETRIC = 'GEOMETRIC',
  AI_FLUID = 'AI_FLUID',
  ORBITAL = 'ORBITAL',
  CYBER_GRID = 'CYBER_GRID',
  KALEIDOSCOPE = 'KALEIDOSCOPE',
  WAVEFORM = 'WAVEFORM',
  WAVE_MOTION = 'WAVE_MOTION'
}

export enum CameraFilter {
  NONE = 'none',
  SEPIA = 'sepia',
  GRAYSCALE = 'grayscale',
  INVERT = 'invert',
  VIVID = 'vivid'
}

export enum ParticleScheme {
  RAINBOW = 'RAINBOW',
  OCEAN = 'OCEAN',
  FIRE = 'FIRE',
  CYBER = 'CYBER',
  NEON = 'NEON',
  MONOCHROME = 'MONOCHROME'
}

export interface AppState {
  isCameraActive: boolean;
  isMicActive: boolean;
  visualMode: VisualMode;
  isSettingsOpen: boolean;
}
