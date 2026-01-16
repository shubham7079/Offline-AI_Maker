
import { GoogleGenAI, Type } from "@google/genai";
import { AssistantConfig, GenerationResult, LLMType, STTType, TTSType } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const generateLocalFallback = (config: AssistantConfig): GenerationResult => {
  const { llm, stt, tts, wakeWord, exitWord, useQuantization } = config;

  const dependencies = ['numpy', 'torch', 'torchvision', 'torchaudio'];
  
  if (llm === LLMType.LLAMA_CPP) {
    dependencies.push('llama-cpp-python');
  } else {
    dependencies.push('transformers', 'accelerate', 'sentencepiece');
    if (useQuantization) dependencies.push('bitsandbytes');
  }

  if (stt === STTType.VOSK) dependencies.push('vosk', 'pyaudio');
  if (stt === STTType.WHISPER_TINY) dependencies.push('openai-whisper', 'sounddevice', 'scipy');
  if (tts === TTSType.PYTTSX3) dependencies.push('pyttsx3');

  const modelMap: Record<string, string> = {
    [LLMType.TINY_LLAMA]: 'TinyLlama/TinyLlama-1.1B-Chat-v1.0',
    [LLMType.PHI_2]: 'microsoft/phi-2',
    [LLMType.SMOL_LM]: 'HuggingFaceTB/SmolLM-135M-Instruct',
    [LLMType.LLAMA_CPP]: 'MaziyarPanahi/Llama-3-8B-Instruct-v0.1-GGUF'
  };

  const modelId = modelMap[llm] || modelMap[LLMType.TINY_LLAMA];

  const pythonCode = `
import os
import sys
import json
import time
import torch

# --- 1. CONFIGURATION ---
WAKE_WORD = "${wakeWord.toLowerCase()}"
EXIT_WORD = "${exitWord.toLowerCase()}"
MODEL_ID = "${modelId}"

print("--- System Startup ---")

# --- 2. TTS ENGINE ---
${tts === TTSType.PYTTSX3 ? `
import pyttsx3
engine = pyttsx3.init()
def speak(text):
    print(f"[AI]: {text}")
    engine.say(text)
    engine.runAndWait()
` : `
def speak(text):
    print(f"[AI]: {text}")
`}

# --- 3. LLM ENGINE ---
${llm === LLMType.LLAMA_CPP ? `
from llama_cpp import Llama
# Note: Ensure you have downloaded the .gguf file manually.
GGUF_FILE = "./llama-3-8b-instruct.gguf"
if not os.path.exists(GGUF_FILE):
    print(f"[!] ERROR: {GGUF_FILE} not found!")
    print("[*] DOWNLOAD FROM: https://huggingface.co/MaziyarPanahi/Llama-3-8B-Instruct-v0.1-GGUF")
    sys.exit(1)

llm = Llama(model_path=GGUF_FILE, n_ctx=2048, n_threads=4)
def generate_response(prompt):
    output = llm(f"Q: {prompt} A: ", max_tokens=128, stop=["Q:", "\\n"])
    return output["choices"][0]["text"].strip()
` : `
from transformers import pipeline
device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"[*] Brain: Using {device.upper()} acceleration")
pipe = pipeline(
    "text-generation", 
    model=MODEL_ID, 
    device_map="auto",
    torch_dtype=torch.bfloat16 if device == "cuda" else torch.float32,
    ${useQuantization ? 'model_kwargs={"load_in_4bit": True}' : ''}
)

def generate_response(prompt):
    messages = [{"role": "system", "content": "You are a helpful offline assistant."},
                {"role": "user", "content": prompt}]
    formatted = pipe.tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    outputs = pipe(formatted, max_new_tokens=128, do_sample=True, temperature=0.7)
    return outputs[0]["generated_text"].split("assistant")[-1].strip()
`}

# --- 4. STT ENGINE ---
${stt === STTType.VOSK ? `
from vosk import Model, KaldiRecognizer
import pyaudio

if not os.path.exists("model"):
    print("[!] ERROR: 'model' folder missing!")
    print("[*] DOWNLOAD FROM: https://alphacephei.com/vosk/models")
    print("[*] Unzip the download and rename the folder to exactly 'model'")
    sys.exit(1)

vosk_model = Model("model")
rec = KaldiRecognizer(vosk_model, 16000)
mic = pyaudio.PyAudio()
stream = mic.open(format=pyaudio.paInt16, channels=1, rate=16000, input=True, frames_per_buffer=8000)
stream.start_stream()

def listen():
    print(f"[*] Listening... (Say '{WAKE_WORD}')")
    while True:
        data = stream.read(4000, exception_on_overflow=False)
        if rec.AcceptWaveform(data):
            res = json.loads(rec.Result())
            text = res.get("text", "").lower()
            if WAKE_WORD in text:
                return text.replace(WAKE_WORD, "").strip()
` : `
def listen():
    return input("Type command: ").lower()
`}

# --- 5. MAIN LOOP ---
def main():
    speak("System Online. I am ready.")
    try:
        while True:
            text = listen()
            if not text: continue
            print(f"[User]: {text}")
            if EXIT_WORD in text:
                speak("Shutting down. Goodbye.")
                break
            response = generate_response(text)
            speak(response)
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()
`.trim();

  return {
    pythonCode,
    setupCommands: [
        `# 1. Update pip`,
        `python -m pip install --upgrade pip`,
        `# 2. Install all dependencies`,
        `pip install ${Array.from(new Set(dependencies)).join(' ')}`,
        `# 3. For NVIDIA GPU support (Optional)`,
        `# pip install bitsandbytes --prefer-binary`
    ],
    explanation: `Targeted ${llm} architecture. ${llm === LLMType.LLAMA_CPP ? 'Requires manual .gguf file.' : 'Auto-downloads model on first run.'}`
  };
};

export const generateAssistantCode = async (config: AssistantConfig): Promise<GenerationResult> => {
  if (!ai) {
    await new Promise(resolve => setTimeout(resolve, 800));
    return generateLocalFallback(config);
  }
  try {
    const prompt = `Generate a complete self-contained Python script for an OFFLINE AI Assistant using ${config.llm}, ${config.stt}, and ${config.tts}. Use wake word "${config.wakeWord}". Return JSON with pythonCode, setupCommands array, and explanation.`;
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            pythonCode: { type: Type.STRING },
            setupCommands: { type: Type.ARRAY, items: { type: Type.STRING } },
            explanation: { type: Type.STRING }
          },
          required: ['pythonCode', 'setupCommands', 'explanation']
        }
      }
    });
    return JSON.parse(response.text || '{}') as GenerationResult;
  } catch (error) {
    return generateLocalFallback(config);
  }
};
