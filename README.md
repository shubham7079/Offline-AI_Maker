# 🤖 Offline AI Architect


**Offline AI Architect** is a professional-grade web application that designs, configures, and generates modular Python code for building fully offline AI voice assistants. By bridging the gap between high-level configuration and hardware-specific inference, it allows anyone to deploy private, zero-latency AI agents on consumer-grade hardware.

---

## 🌟 Key Features

- **Brain Config (LLM Selection):** Choose from optimized models like `Microsoft Phi-2`, `HuggingFace SmolLM`, or the industry-standard `Llama-3-8B (GGUF)`.
- **Sensory Integration:** Configure STT (Speech-to-Text) using `Vosk` or `OpenAI Whisper` and TTS (Text-to-Speech) using `pyttsx3` or `Suno Bark`.
- **Hardware-Aware Architecting:** Generates specific logic for 4-bit quantization and CPU/GPU acceleration (CUDA).
- **Interactive Blueprints:** Real-time generation of self-contained Python scripts with built-in syntax highlighting.
- **Privacy-First:** Every generated agent runs 100% locally with zero cloud dependencies.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS.
- **Logic Engine:** Google Gemini API (for advanced code synthesis).
- **Syntax Highlighting:** Prism.js (Custom Night-Owl Theme).
- **Icons & UI:** FontAwesome 6, Inter & Fira Code Typefaces.

---

## 🚀 Quick Start Guide

### 1. Generate Your Blueprint
Use the web interface to select your desired model configuration and hardware preferences. Click **"Generate Agent"** to receive your `assistant.py` script.

### 2. Prepare the Environment
Ensure you have Python 3.10+ installed. Create a fresh project directory:
```bash
mkdir MyLocalAI && cd MyLocalAI
