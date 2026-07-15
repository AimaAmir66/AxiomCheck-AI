import React, { useState, useEffect } from "react";
import { Terminal, Copy, Check, ArrowLeft, ShieldCheck, Sparkles, Search } from "lucide-react";

export default function ResultDashboard({ result, onReset }) {
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedComment, setExpandedComment] = useState({});

  const { total_score, max_score, breakdown = [], thinking_log = "" } = result;
  
  // Calculate percentages
  const scorePercent = max_score > 0 ? (total_score / max_score) * 100 : 0;

  // Run confetti if score is high (>= 80%)
  useEffect(() => {
    if (scorePercent >= 80) {
      import("canvas-confetti")
        .then((module) => {
          const confetti = module.default;
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.6 },
            colors: ["#38bdf8", "#4ade80", "#ffffff"],
          });
        })
        .catch(() => {
          console.warn("confetti loading skipped");
        });
    }
  }, [scorePercent]);

  const handleCopyLog = () => {
    navigator.clipboard.writeText(thinking_log);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getScoreColor = (percent) => {
    if (percent >= 80) return "text-emerald-400 text-glow-green";
    if (percent >= 50) return "text-amber-400 text-glow-amber";
    return "text-red-400";
  };

  const getScoreBg = (percent) => {
    if (percent >= 80) return "bg-emerald-500/5 border-emerald-500/20";
    if (percent >= 50) return "bg-amber-500/5 border-amber-500/20";
    return "bg-red-500/5 border-red-500/20";
  };

  const getScoreProgressBg = (percent) => {
    if (percent >= 80) return "bg-emerald-400";
    if (percent >= 50) return "bg-amber-400";
    return "bg-red-400";
  };

  // Filter logs by search term
  const filteredLogLines = thinking_log
    .split("\n")
    .map((line, idx) => ({ text: line, num: idx + 1 }))
    .filter((line) => line.text.toLowerCase().includes(searchTerm.toLowerCase()));

  const toggleComment = (idx) => {
    setExpandedComment((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 animate-fade-in">
      {/* Dashboard Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-white transition uppercase font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-sky-400" /> &lt; Grade New Work
          </button>
          <h2 className="text-3xl font-black text-white mt-2">
            Compliance Evaluation Report
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/5 bg-slate-900/40 font-mono text-[10px] text-slate-400 font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-450 text-emerald-400" />
            <span>AI Code Certified</span>
          </div>
          <button
            onClick={onReset}
            className="px-4 py-2 bg-slate-950 hover:bg-slate-900 text-white rounded-xl font-mono text-xs border border-white/10 hover:border-white/20 transition font-bold"
          >
            Reset Console
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* LEFT COLUMN: SCORECARD & RUBRIC COMPLIANCE (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Summary Score Card */}
          <div className={`bg-slate-900 border-2 border-slate-850 rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-6 shadow-[6px_6px_0px_0px_rgba(14,165,233,0.12)] ${getScoreBg(scorePercent)}`}>
            {/* Score Ring / Badge */}
            <div className="relative w-28 h-28 flex-shrink-0 flex items-center justify-center rounded-full border-4 border-slate-900 bg-slate-950 shadow-inner">
              <div className="text-center">
                <span className={`text-3xl font-mono font-bold block leading-none mb-1 ${getScoreColor(scorePercent)}`}>
                  {total_score}
                </span>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest border-t border-white/5 pt-1.5 px-2 font-bold block">
                  of {max_score}
                </span>
              </div>
              {scorePercent >= 80 && (
                <div className="absolute -top-1 -right-1 bg-amber-400 rounded-full p-1.5 border border-slate-950 shadow animate-bounce">
                  <Sparkles className="w-3.5 h-3.5 text-slate-950" />
                </div>
              )}
            </div>

            {/* Performance Summary */}
            <div className="text-center sm:text-left flex-1">
              <h3 className="text-lg font-bold text-white mb-1.5">
                Evaluation Score Summary
              </h3>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                The compliance engine evaluated the work at <span className="font-mono font-bold text-white">{scorePercent.toFixed(0)}%</span> compliance against the configured rubric weights.
              </p>
              
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                <span className="px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg bg-slate-950/80 border border-white/5 text-slate-400">
                  CRITERIA: {breakdown.length} Checked
                </span>
                <span className="px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg bg-slate-950/80 border border-white/5 text-slate-400">
                  ENGINE: Gemma Reasoning Core
                </span>
              </div>
            </div>
          </div>

          {/* Breakdown Scorecard */}
          <div className="bg-slate-900 border-2 border-slate-850 rounded-3xl p-6 flex-1 shadow-[8px_8px_0px_0px_rgba(14,165,233,0.12)]">
            <h3 className="text-xs font-mono font-bold text-slate-350 border-b border-white/5 pb-3.5 mb-5 uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-450 text-emerald-400" /> Compliance Breakdown & Feedback
            </h3>

            <div className="space-y-4">
              {breakdown.map((item, idx) => {
                const criterionPercent = item.max > 0 ? (item.earned / item.max) * 100 : 0;
                const isExpanded = !!expandedComment[idx];

                return (
                  <div
                    key={idx}
                    className="border border-white/5 bg-slate-950/40 hover:bg-slate-950/85 transition-colors rounded-xl overflow-hidden shadow-sm"
                  >
                    {/* Collapsible Criterion Header */}
                    <div
                      onClick={() => toggleComment(idx)}
                      className="p-4 cursor-pointer flex justify-between items-center gap-4 select-none hover:text-white"
                    >
                      <div className="flex-1">
                        <div className="flex justify-between items-baseline mb-2">
                          <h4 className="font-bold text-sm text-slate-100">
                            {item.criterion}
                          </h4>
                          <span className={`font-mono text-xs font-bold pl-2 ${getScoreColor(criterionPercent)}`}>
                            {item.earned} / {item.max}
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${getScoreProgressBg(
                              criterionPercent
                            )}`}
                            style={{ width: `${criterionPercent}%` }}
                          ></div>
                        </div>
                      </div>

                      <div className="text-slate-500 hover:text-slate-350 text-[10px] font-mono font-bold bg-slate-950 border border-white/5 px-2 py-0.5 rounded-md">
                        {isExpanded ? "HIDE" : "VIEW"}
                      </div>
                    </div>

                    {/* Explanatory Comments */}
                    {isExpanded && (
                      <div className="px-4 pb-4 pt-1 border-t border-white/5 bg-slate-950/90 text-xs text-slate-300 leading-relaxed">
                        <div className="text-[10px] font-mono text-slate-500 mb-2 uppercase tracking-wide border-b border-white/5 pb-1">
                          Evaluator Diagnostics
                        </div>
                        <p className="whitespace-pre-line font-mono text-[12px] bg-slate-900/30 p-3 rounded-lg border border-white/5 text-slate-200">
                          {item.comment || "No detailed feedback generated by the compiler."}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: TERMINAL THINKING LOG PANEL (5 cols) */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="border-2 border-slate-800 bg-[#05070a] rounded-3xl shadow-[8px_8px_0px_0px_rgba(14,165,233,0.12)] overflow-hidden terminal-scanlines flex flex-col flex-1 min-h-[500px]">
            {/* Terminal Top Bar */}
            <div className="bg-[#090d16] px-4 py-3.5 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs">
                <Terminal className="w-4 h-4 text-sky-400 text-glow-sky animate-pulse" />
                <span className="text-slate-300 font-bold uppercase tracking-wider text-[10px]">
                  Gemma Inference Log
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyLog}
                  className="p-1.5 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-white transition flex items-center gap-1 font-mono text-[10px] font-bold border border-white/5"
                  title="Copy log to clipboard"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>COPY LOG</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Log Search Filter Bar */}
            <div className="bg-slate-950 px-4 py-2 border-b border-white/5 flex items-center gap-2 font-mono text-[11px]">
              <Search className="w-3.5 h-3.5 text-slate-650 text-slate-500" />
              <input
                type="text"
                placeholder="grep filter lines..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent border-none outline-none flex-1 text-sky-400 placeholder-slate-700 font-medium"
              />
              <span className="text-[10px] text-slate-500 font-bold bg-[#090d16] px-2 py-0.5 rounded border border-white/5">
                {filteredLogLines.length} LINES
              </span>
            </div>

            {/* Terminal Window content */}
            <div className="flex-1 p-4 bg-[#05070a] overflow-y-auto font-mono text-[11px] leading-6 text-slate-300 max-h-[550px] relative select-text">
              <div className="absolute top-0 left-0 right-0 h-1 bg-sky-500/5 blur-sm animate-scanline pointer-events-none"></div>

              {filteredLogLines.length === 0 ? (
                <div className="text-slate-600 text-center py-20 italic font-mono text-xs">
                  -- No matching compiler lines --
                </div>
              ) : (
                <div className="table w-full border-collapse">
                  {filteredLogLines.map((line) => (
                    <div key={line.num} className="table-row hover:bg-white/5 transition-colors">
                      {/* Line Number gutter */}
                      <span className="table-cell text-slate-650 pr-4 select-none text-right w-8 opacity-25 border-r border-white/5 text-[10px] leading-6">
                        {line.num}
                      </span>
                      {/* Line text */}
                      <span className="table-cell pl-4 text-slate-300 leading-6 whitespace-pre-wrap select-text break-all">
                        {line.text}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Terminal Footer Info */}
            <div className="bg-[#090d16] px-4 py-2.5 border-t border-white/5 font-mono text-[9px] text-slate-500 flex justify-between font-bold">
              <span>SYSTEM COMPILE: OK</span>
              <span>GEMMA GRADED</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

