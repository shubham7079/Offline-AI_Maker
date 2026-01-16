
import React, { useState, useEffect, useRef } from 'react';

interface Props {
  code: string;
  language: string;
  title: string;
}

declare global {
  interface Window {
    Prism: any;
  }
}

const CodeDisplay: React.FC<Props> = ({ code, language, title }) => {
  const [copied, setCopied] = useState(false);
  const codeRef = useRef<HTMLElement>(null);

  // Trigger Prism highlighting whenever code or language changes
  useEffect(() => {
    if (codeRef.current && window.Prism) {
      window.Prism.highlightElement(codeRef.current);
    }
  }, [code, language]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = code.split('\n');

  return (
    <div className="bg-[#0b1221] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl mb-8 group transition-all hover:border-blue-500/30">
      {/* IDE Header */}
      <div className="flex items-center justify-between px-5 py-3 bg-[#131d31] border-b border-slate-800/50">
        <div className="flex items-center gap-4">
          {/* Decorative Window Buttons */}
          <div className="flex gap-2 mr-2">
            <div className="w-3 h-3 rounded-full bg-rose-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{title}</span>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded uppercase font-bold">{language}</span>
          </div>
        </div>
        
        <button 
          onClick={handleCopy}
          className={`text-xs font-bold flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all ${
            copied ? 'text-emerald-400 bg-emerald-400/10' : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
          }`}
        >
          {copied ? (
            <><i className="fas fa-check"></i> Copied!</>
          ) : (
            <><i className="far fa-copy"></i> Copy Code</>
          )}
        </button>
      </div>

      {/* Editor Content */}
      <div className="flex relative min-h-[100px] bg-[#0b1221]">
        {/* Line Numbers Gutter */}
        <div className="bg-[#0b1221] border-r border-slate-800/50 py-5 px-4 text-right select-none shrink-0 min-w-[56px]">
          {lines.map((_, i) => (
            <div key={i} className="text-[11px] leading-6 code-font text-slate-600 font-medium">
              {i + 1}
            </div>
          ))}
        </div>

        {/* Code Content */}
        <div className="flex-1 overflow-x-auto">
          <pre className="py-5 px-6 !bg-transparent !m-0 !p-0">
            <code 
              ref={codeRef}
              className={`language-${language} code-font text-[13px] leading-6`}
              style={{ background: 'transparent' }}
            >
              {code}
            </code>
          </pre>
        </div>
      </div>
      
      {/* Footer Hint */}
      <div className="bg-[#0f172a] px-5 py-2 border-t border-slate-800/50 flex justify-end">
        <div className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">
            {lines.length} Lines &bull; {code.length} Characters
        </div>
      </div>
    </div>
  );
};

export default CodeDisplay;