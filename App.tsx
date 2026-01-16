
import React, { useState } from 'react';
import { LLMType, STTType, TTSType, AssistantConfig, GenerationResult } from './types';
import { DEFAULT_CONFIG } from './constants';
import { generateAssistantCode } from './services/geminiService';
import CodeDisplay from './components/CodeDisplay';

const App: React.FC = () => {
  const [config, setConfig] = useState<AssistantConfig>(DEFAULT_CONFIG);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const data = await generateAssistantCode(config);
      setResult(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0f172a] text-slate-200">
      {/* Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <i className="fas fa-robot text-2xl text-white"></i>
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight">OFFLINE AI ARCHITECT</h1>
              <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest">v2.5 Full Agent Suite</p>
            </div>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => setShowGuide(!showGuide)}
              className={`px-6 py-2 rounded-full text-sm font-bold transition-all border ${showGuide ? 'bg-blue-600 border-blue-500 text-white' : 'border-slate-700 text-slate-400 hover:text-white hover:border-slate-500'}`}
            >
              <i className="fas fa-map-signs mr-2"></i> Implementation Guide
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 py-10 flex flex-col lg:flex-row gap-10">
        {/* Left: Configuration Panel */}
        <aside className="w-full lg:w-80 shrink-0 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
            <h2 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em] mb-6">Brain Config</h2>
            
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400">LLM Model</label>
                <select 
                  value={config.llm}
                  onChange={(e) => setConfig({...config, llm: e.target.value as LLMType})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {Object.values(LLMType).map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400">STT Listening</label>
                <select 
                  value={config.stt}
                  onChange={(e) => setConfig({...config, stt: e.target.value as STTType})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {Object.values(STTType).map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400">TTS Speaking</label>
                <select 
                  value={config.tts}
                  onChange={(e) => setConfig({...config, tts: e.target.value as TTSType})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {Object.values(TTSType).map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Wake Word</label>
                  <input 
                    type="text" 
                    value={config.wakeWord}
                    onChange={(e) => setConfig({...config, wakeWord: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Exit Word</label>
                  <input 
                    type="text" 
                    value={config.exitWord}
                    onChange={(e) => setConfig({...config, exitWord: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <button 
                onClick={handleGenerate}
                disabled={loading}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl transition-all active:scale-95"
              >
                {loading ? <i className="fas fa-spinner fa-spin mr-2"></i> : <i className="fas fa-magic mr-2"></i>}
                {loading ? 'Building Agent...' : 'Generate Agent'}
              </button>
            </div>
          </div>

          {/* Local Folder Visualizer */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Required Folder Structure</h3>
            <div className="bg-slate-950 p-4 rounded-xl text-[11px] font-mono text-blue-300">
                <div className="flex gap-2 mb-2"><i className="far fa-folder-open text-amber-500"></i> MyAgent/</div>
                <div className="ml-4 flex gap-2"><i className="fab fa-python text-blue-400"></i> assistant.py</div>
                <div className="ml-4 flex gap-2"><i className="far fa-folder text-amber-500"></i> model/ <span className="text-slate-600 text-[9px] font-sans">(Vosk unzip here)</span></div>
                {config.llm === LLMType.LLAMA_CPP && (
                    <div className="ml-4 flex gap-2"><i className="far fa-file text-slate-500"></i> llama-3-8b.gguf</div>
                )}
            </div>
          </div>
        </aside>

        {/* Right Content Area */}
        <section className="flex-1 min-w-0">
          {showGuide && (
            <div className="bg-blue-600/10 border border-blue-500/30 rounded-3xl p-8 mb-10 fade-in">
                <h2 className="text-2xl font-black text-white mb-6">Master Setup Guide</h2>
                <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-black text-sm">1</div>
                            <div>
                                <h4 className="font-bold text-white">Install Python</h4>
                                <p className="text-sm text-slate-400">Download and install Python 3.10+. IMPORTANT: Check "Add to PATH" during install.</p>
                                <a href="https://www.python.org/downloads/" target="_blank" className="text-blue-400 text-xs font-bold hover:underline">Download Official Python <i className="fas fa-external-link-alt ml-1"></i></a>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-black text-sm">2</div>
                            <div>
                                <h4 className="font-bold text-white">Speech Models</h4>
                                <p className="text-sm text-slate-400">Unzip the Vosk model and rename the internal folder to exactly "model".</p>
                                <a href="https://alphacephei.com/vosk/models" target="_blank" className="text-blue-400 text-xs font-bold hover:underline">Browse Vosk Models <i className="fas fa-external-link-alt ml-1"></i></a>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-6">
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-black text-sm">3</div>
                            <div>
                                <h4 className="font-bold text-white">LLM GGUF (Optional)</h4>
                                <p className="text-sm text-slate-400">If using Llama-3-GGUF, download the file and place it in the project root.</p>
                                <a href="https://huggingface.co/MaziyarPanahi/Llama-3-8B-Instruct-v0.1-GGUF" target="_blank" className="text-blue-400 text-xs font-bold hover:underline">Get Llama GGUF <i className="fas fa-external-link-alt ml-1"></i></a>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center font-black text-sm">4</div>
                            <div>
                                <h4 className="font-bold text-white">Execute</h4>
                                <p className="text-sm text-slate-400">Run the pip commands below, then start your agent: <code>python assistant.py</code></p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
          )}

          {!result && !loading && (
            <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-20 flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 bg-blue-600/10 rounded-full flex items-center justify-center mb-8 border border-blue-500/20">
                <i className="fas fa-microchip text-4xl text-blue-500"></i>
              </div>
              <h2 className="text-4xl font-black text-white mb-4 tracking-tighter">Ready to Build?</h2>
              <p className="text-slate-500 max-w-md mx-auto leading-relaxed">
                Choose your AI's brain, ears, and voice on the left. We'll generate the full Python implementation for you.
              </p>
            </div>
          )}

          {loading && (
            <div className="py-20 flex flex-col items-center">
              <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-6"></div>
              <h3 className="text-xl font-bold">Compiling AI Blueprint...</h3>
            </div>
          )}

          {result && (
            <div className="space-y-10 pb-20 fade-in">
              <div className="bg-emerald-500/10 border border-emerald-500/30 p-6 rounded-3xl flex items-center gap-6">
                <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center shrink-0">
                    <i className="fas fa-check text-white text-xl"></i>
                </div>
                <div>
                    <h3 className="font-black text-white">Blueprint Generated</h3>
                    <p className="text-xs text-slate-400">{result.explanation}</p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-3">
                    <i className="fas fa-terminal text-emerald-400"></i> Command Center
                </h3>
                <CodeDisplay 
                    title="Run these in Terminal/CMD"
                    language="bash"
                    code={result.setupCommands.join('\n')}
                />
              </div>

              <div>
                <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-3">
                    <i className="fab fa-python text-blue-400"></i> Source Code (assistant.py)
                </h3>
                <CodeDisplay 
                    title="Project Main Logic"
                    language="python"
                    code={result.pythonCode}
                />
              </div>
              
              <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl">
                <h3 className="font-black text-white mb-4">Final Check</h3>
                <ul className="space-y-3 text-sm text-slate-400">
                    <li className="flex gap-3"><i className="fas fa-check text-blue-500"></i> Python 3.10+ installed and in PATH</li>
                    <li className="flex gap-3"><i className="fas fa-check text-blue-500"></i> Microphone is plugged in and working</li>
                    <li className="flex gap-3"><i className="fas fa-check text-blue-500"></i> Folder renamed to <code>model</code></li>
                    <li className="flex gap-3"><i className="fas fa-check text-blue-500"></i> Dependencies installed with <code>pip</code></li>
                </ul>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-slate-800 py-10 text-center text-[10px] font-black text-slate-600 uppercase tracking-[0.4em]">
        <p> &#169;2026 <b>Shubham Singh </b>Offline AI Architect &bull; 100% Private &bull; 0% Latency &bull; Forever Free</p>
      </footer>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-in {
          animation: fadeIn 0.4s ease-out;
        }
      `}</style>
    </div>
  );
};

export default App;
