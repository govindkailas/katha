import { GoogleGenAI, LiveSession, LiveServerMessage, Modality } from '@google/genai';
import { MODEL_NAME, VOICE_NAME, TOOLS } from '../constants';
import { base64ToUint8Array, createPcmBlob, decodeAudioData } from './audioUtils';

export class LiveClient {
  private client: GoogleGenAI;
  private sessionPromise: Promise<LiveSession> | null = null;
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private inputSource: MediaStreamAudioSourceNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  private outputNode: GainNode | null = null;
  private nextStartTime = 0;
  private activeSources = new Set<AudioBufferSourceNode>();
  
  // Analyser for visualization
  public outputAnalyser: AnalyserNode | null = null;

  public onDisconnect: () => void = () => {};
  public onError: (error: Error) => void = () => {};
  public onGenerateImage: (prompt: string) => void = () => {};
  public onUnderstandingUpdate: (summary: string, confidence: number) => void = () => {};

  constructor() {
    this.client = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async connect(systemInstruction: string): Promise<void> {
    // 1. Initialize Audio Contexts
    this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    
    // Resume contexts if suspended (browser autoplay policy)
    if (this.inputAudioContext.state === 'suspended') await this.inputAudioContext.resume();
    if (this.outputAudioContext.state === 'suspended') await this.outputAudioContext.resume();

    // Setup Output Node & Analyser
    this.outputNode = this.outputAudioContext.createGain();
    this.outputAnalyser = this.outputAudioContext.createAnalyser();
    this.outputAnalyser.fftSize = 256;
    this.outputNode.connect(this.outputAnalyser);
    this.outputAnalyser.connect(this.outputAudioContext.destination);

    // 2. Start Microphone Stream with Echo Cancellation
    const stream = await navigator.mediaDevices.getUserMedia({ 
      audio: {
        sampleRate: 16000,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });
    
    this.inputSource = this.inputAudioContext.createMediaStreamSource(stream);
    this.processor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);

    // 3. Connect to Gemini Live
    this.sessionPromise = this.client.live.connect({
      model: MODEL_NAME,
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_NAME } },
        },
        systemInstruction: systemInstruction,
        tools: TOOLS,
      },
      callbacks: {
        onopen: this.handleOnOpen.bind(this),
        onmessage: this.handleOnMessage.bind(this),
        onclose: this.handleOnClose.bind(this),
        onerror: this.handleOnError.bind(this),
      },
    });

    // Wait for initial connection to ensure we catch immediate errors
    try {
        await this.sessionPromise;
    } catch (e) {
        this.disconnect();
        throw e;
    }
  }

  private handleOnOpen() {
    console.log('Gemini Live Session Opened');
    if (!this.inputSource || !this.processor || !this.inputAudioContext) return;

    // Connect audio processing graph
    this.inputSource.connect(this.processor);
    this.processor.connect(this.inputAudioContext.destination);

    this.processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      
      // Calculate RMS (Root Mean Square) to detect volume level
      let sum = 0;
      for (let i = 0; i < inputData.length; i++) {
        sum += inputData[i] * inputData[i];
      }
      const rms = Math.sqrt(sum / inputData.length);

      // Noise Gate: Only send audio if it exceeds a silence threshold (0.01)
      if (rms > 0.01) {
        const blob = createPcmBlob(inputData);
        this.sessionPromise?.then((session) => {
          session.sendRealtimeInput({ media: blob });
        });
      }
    };
  }

  private async handleOnMessage(message: LiveServerMessage) {
    // Detect if this message contains a report_understanding tool call
    const hasUnderstandingCheck = message.toolCall?.functionCalls?.some(fc => fc.name === 'report_understanding');

    // Handle Audio Output
    // If we have an understanding check in this message, IGNORE any accompanying audio.
    // This prevents the model from "thinking out loud" or starting the answer before the check is complete.
    const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (base64Audio && this.outputAudioContext && this.outputNode && !hasUnderstandingCheck) {
      const pcmData = base64ToUint8Array(base64Audio);
      const audioBuffer = await decodeAudioData(pcmData, this.outputAudioContext, 24000, 1);
      
      this.playAudioBuffer(audioBuffer);
    }

    // Handle Tool Calls (Image Generation & Understanding)
    if (message.toolCall) {
      this.handleToolCall(message.toolCall);
    }

    // Handle Interruption
    if (message.serverContent?.interrupted) {
      console.log('Model interrupted by user');
      this.stopAllAudio();
    }
  }

  private handleToolCall(toolCall: any) {
    const functionResponses = toolCall.functionCalls.map((fc: any) => {
      if (fc.name === 'generate_illustration') {
        const prompt = fc.args['prompt'];
        this.onGenerateImage(prompt);
        return {
          id: fc.id,
          name: fc.name,
          response: { result: 'Image generation started.' }
        };
      } else if (fc.name === 'report_understanding') {
        const summary = fc.args['summary'];
        const confidence = fc.args['confidence'];
        this.onUnderstandingUpdate(summary, confidence);
        return {
          id: fc.id,
          name: fc.name,
          response: { result: 'Understanding logged by UI. Proceed based on confidence logic.' }
        };
      }
      return { id: fc.id, name: fc.name, response: { result: 'Unknown function' } };
    });

    this.sessionPromise?.then(session => {
      session.sendToolResponse({ functionResponses });
    });
  }

  private playAudioBuffer(buffer: AudioBuffer) {
    if (!this.outputAudioContext || !this.outputNode) return;

    // Ensure playback timing is continuous
    this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);

    const source = this.outputAudioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(this.outputNode);
    
    source.start(this.nextStartTime);
    this.nextStartTime += buffer.duration;
    
    this.activeSources.add(source);
    source.onended = () => {
      this.activeSources.delete(source);
    };
  }

  private stopAllAudio() {
    this.activeSources.forEach(source => {
        try { source.stop(); } catch (e) { /* ignore already stopped */ }
    });
    this.activeSources.clear();
    if (this.outputAudioContext) {
        this.nextStartTime = this.outputAudioContext.currentTime;
    }
  }

  private handleOnClose(e: CloseEvent) {
    console.log('Gemini Live Session Closed', e);
    this.disconnect();
    this.onDisconnect();
  }

  private handleOnError(e: ErrorEvent) {
    console.error('Gemini Live Session Error', e);
    this.disconnect();
    this.onError(new Error("Connection error"));
  }

  disconnect() {
    // Close Session
    this.sessionPromise?.then(session => session.close());
    this.sessionPromise = null;

    // Stop Microphone
    if (this.inputSource) {
        this.inputSource.disconnect();
        this.inputSource.mediaStream.getTracks().forEach(track => track.stop());
        this.inputSource = null;
    }
    if (this.processor) {
        this.processor.disconnect();
        this.processor.onaudioprocess = null;
        this.processor = null;
    }
    if (this.inputAudioContext) {
        this.inputAudioContext.close();
        this.inputAudioContext = null;
    }

    // Stop Output
    this.stopAllAudio();
    if (this.outputAudioContext) {
        this.outputAudioContext.close();
        this.outputAudioContext = null;
    }
    this.outputNode = null;
    this.outputAnalyser = null;
    this.nextStartTime = 0;
  }
}