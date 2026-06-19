export interface STTProvider {
  transcribe(audioData: Buffer): Promise<string>;
}

export interface TTSProvider {
  synthesize(text: string): Promise<Buffer>;
}

export class VoiceInterface {
  constructor(
    private stt?: STTProvider,
    private tts?: TTSProvider
  ) {}

  async listen(audioData: Buffer): Promise<string> {
    if (!this.stt) throw new Error('STT Provider not configured');
    return this.stt.transcribe(audioData);
  }

  async speak(text: string): Promise<Buffer> {
    if (!this.tts) throw new Error('TTS Provider not configured');
    return this.tts.synthesize(text);
  }
}
