
import { LLMType, STTType, TTSType, AssistantConfig } from './types';

export const DEFAULT_CONFIG: AssistantConfig = {
  llm: LLMType.TINY_LLAMA,
  stt: STTType.VOSK,
  tts: TTSType.PYTTSX3,
  wakeWord: 'Computer',
  exitWord: 'exit',
  useQuantization: true,
};
