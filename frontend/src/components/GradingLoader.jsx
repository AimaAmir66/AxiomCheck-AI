import React, { useState, useEffect } from "react";
import { Cpu, Server, Compass, Sparkles, Terminal } from "lucide-react";

export default function GradingLoader() {
  const [seconds, setSeconds] = useState(0);
  const [statusIndex, setStatusIndex] = useState(0);
  
  const statuses = [
    { text: "Reading student submission and verifying parameters...", icon: <Terminal className="w-4 h-4 text-emerald-400 animate-pulse" /> },
    { text: "Verifying connection to Gemma API engine (port 8000)...", icon: <Server className="w-4 h-4 text-sky-400" /> },
    { text: "Gemma core: Parsing rubric criteria specifications...", icon: <Compass className="w-4 h-4 text-purple-400 animate-spin-slow" /> },
    { text: "Gemma core: Initializing semantic scoring matrices...", icon: <Cpu className="w-4 h-4 text-indigo-400" /> },
    { text: "Evaluating submission structure & style compliance guidelines...", icon: <Sparkles className="w-4 h-4 text-purple-400" /> },
    { text: "Applying individual criterion grading & generating feedback comments...", icon: <Cpu className="w-4 h-4 text-emerald-400" /> },
    { text: "Structuring markdown scorecard and finalizing JSON format...", icon: <Server className="w-4 h-4 text-sky-400" /> },
    { text: "Compiling gemma thinking log and scoring weights...", icon: <Terminal className="w-4 h-4 text-purple-400" /> }
  ];

  // Increment timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => +(prev + 0.1).toFixed(1));
    }, 100);
    return () => clearInterval(timer);
  }, []);

  // Cycle statuses
  useEffect(() => {
    const statusTimer = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % statuses.length);
    }, 3200);
    return () => clearInterval(statusTimer);
  }, [statuses.length]);

  return (
    <div className="max-w-2xl mx-auto py-16 px-4 animate-fade-in">
      <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl p-8 shadow-[8px_8px_0px_0px_rgba(14,165,233,0.15)] relative overflow-hidden terminal-scanlines">
        {/* Glow corner accents */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-sky-500/5 blur-3xl rounded-full pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-36 h-36 bg-purple-500/5 blur-3xl rounded-full pointer-events-none"></div>

        {/* Console Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-8">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping"></span>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-semibold">
              Gemma Grading Core active
            </span>
          </div>
          <span className="text-[10px] font-mono text-sky-400 font-bold text-glow-sky">
            DIAGNOSTICS PANEL
          </span>
        </div>

        {/* Loading Spinner Emblem */}
        <div className="flex justify-center mb-8 relative">
          <div className="w-24 h-24 rounded-full border border-dashed border-slate-800 flex items-center justify-center animate-spin-slow">
            <div className="w-18 h-18 rounded-full border border-dashed border-sky-500/25 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full border border-sky-500/40 flex items-center justify-center bg-slate-950 shadow-inner">
                <Cpu className="w-5 h-5 text-sky-400 text-glow-sky" />
              </div>
            </div>
          </div>
          {/* Pulsing glow under loader */}
          <div className="absolute inset-0 m-auto w-20 h-20 bg-sky-500/5 rounded-full blur-xl animate-pulse"></div>
        </div>

        {/* Grading Status and Progress */}
        <div className="space-y-6 text-center">
          <div>
            <div className="text-2xl font-mono text-white tracking-wider flex justify-center items-baseline gap-1">
              <span className="text-slate-400 font-medium">ELAPSED:</span>
              <span className="text-sky-400 font-bold text-glow-sky min-w-[70px] text-right">
                {seconds.toFixed(1)}
              </span>
              <span className="text-sm text-slate-500 font-bold">s</span>
            </div>
            <p className="text-[10px] font-mono text-slate-500 mt-1.5 font-medium">Average compilation window: 20s - 75s</p>
          </div>

          <div className="h-1 bg-slate-900 rounded-full overflow-hidden max-w-xs mx-auto border border-white/5">
            <div className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 w-3/4 animate-pulse rounded-full"></div>
          </div>

          {/* Log Window */}
          <div className="bg-[#04060b] border border-white/5 rounded-xl p-4 max-w-lg mx-auto text-left font-mono text-[11px] leading-relaxed shadow-inner">
            <div className="flex items-center gap-2 mb-3 text-slate-500 border-b border-white/5 pb-2 text-[10px] font-bold">
              <span>$ gemma --verify-compliance --inference</span>
            </div>
            
            {/* Status logs */}
            <div className="space-y-3">
              {statuses.map((status, index) => {
                const isCurrent = index === statusIndex;
                const isPassed = index < statusIndex;
                
                return (
                  <div
                    key={index}
                    className={`flex items-start gap-3 transition-opacity duration-300 ${
                      isCurrent
                        ? "opacity-100 text-white"
                        : isPassed
                        ? "opacity-60 text-slate-400"
                        : "opacity-20 text-slate-600"
                    }`}
                  >
                    <span className="mt-0.5 select-none font-bold">
                      {isPassed ? (
                        <span className="text-emerald-400 font-bold">[OK]</span>
                      ) : isCurrent ? (
                        <span className="text-amber-400 font-bold animate-pulse">&gt;&gt;</span>
                      ) : (
                        <span className="text-slate-800">..</span>
                      )}
                    </span>
                    <div className="flex items-center gap-2 flex-1 font-medium">
                      {isCurrent && status.icon}
                      <span className={isCurrent ? "text-sky-400 font-semibold" : "text-slate-350"}>
                        {status.text}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

