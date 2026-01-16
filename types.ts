
export enum LLMType {
  TINY_LLAMA = 'TinyLlama-1.1B',
  PHI_2 = 'Microsoft Phi-2',
  LLAMA_CPP = 'Llama-3-8B (GGUF)',
  SMOL_LM = 'HuggingFace SmolLM'
}

export enum STTType {
  VOSK = 'Vosk (Pure Offline)',
  WHISPER_TINY = 'OpenAI Whisper (Tiny/Base)',
  SPEECH_RECOGNITION = 'SpeechRecognition (Local Engine)'
}

export enum TTSType {
  PYTTSX3 = 'pyttsx3 (Fastest)',
  GTTS_OFFLINE = 'gTTS (Offline Mode)',
  BARK = 'Suno Bark (Neural Quality)'
}

export interface AssistantConfig {
  llm: LLMType;
  stt: STTType;
  tts: TTSType;
  wakeWord: string;
  exitWord: string;
  useQuantization: boolean;
}

export interface GenerationResult {
  pythonCode: string;
  setupCommands: string[];
  explanation: string;
}
