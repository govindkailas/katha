export enum ConnectionStatus {
  DISCONNECTED = 'disconnected',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  ERROR = 'error',
}

export interface LiveConfig {
  voiceName: string;
}

export interface AudioVisualizerProps {
  analyser: AnalyserNode | null;
  isActive: boolean;
  accentColor?: string;
}

export type EpicId = 'mahabharata' | 'ramayana';

export interface EpicData {
  id: EpicId;
  title: string;
  sage: string;
  description: string;
  systemInstruction: string;
}