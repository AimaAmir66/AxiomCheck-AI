import React, { useState, useEffect, useRef } from "react";
import { getAssignmentDetails } from "../api";
import { ChevronLeft, Upload, Code2, Sparkles, CheckCircle2, AlertCircle, FileCode } from "lucide-react";

export default function SubmissionPanel({ assignment, onBack, onSubmit }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Submission States
  const [submissionText, setSubmissionText] = useState("");
  const [fileName, setFileName] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  
  // Code editor lines
  const [lineCount, setLineCount] = useState(1);
  const textareaRef = useRef(null);
  const lineGutterRef = useRef(null);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getAssignmentDetails(assignment.assignment_id);
        setDetails(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [assignment.assignment_id]);

  // Sync scrolling of line numbers with code textarea
  const handleScroll = () => {
    if (textareaRef.current && lineGutterRef.current) {
      lineGutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  // Sync line numbers and text content
  const handleCodeChange = (e) => {
    const val = e.target.value;
    setSubmissionText(val);
    const lines = val.split("\n").length;
    setLineCount(lines || 1);
  };

  // Sync word count for text submissions
  const handleTextChange = (e) => {
    const val = e.target.value;
    setSubmissionText(val);
    const words = val.trim().split(/\s+/).filter(Boolean).length;
    setWordCount(words);
  };

  // Drag and Drop files handler
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  // Extract text from the uploaded file client-side
  const handleFile = (file) => {
    setFileName(file.name);
    const reader = new FileReader();

    if (file.name.endsWith(".pdf")) {
      reader.onload = (e) => {
        const text = e.target.result;
        if (text.startsWith("%PDF")) {
          setSubmissionText(
            `[DOCUMENT EXTRACTED: ${file.name}]\n\n` + 
            `Note: Uploaded file is a binary PDF. For the best grading results with Gemma-4, please copy-paste your raw document text directly or upload a plain text (.txt, .md) file.\n\n` +
            `Here is the raw character data parsed:\n` +
            text.replace(/[^\x20-\x7E\n]/g, " ").substring(0, 2000)
          );
        } else {
          setSubmissionText(text);
        }
      };
      reader.readAsText(file);
    } else {
      reader.onload = (e) => {
        setSubmissionText(e.target.result);
      };
      reader.readAsText(file);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!submissionText.trim()) return;
    onSubmit(submissionText);
  };

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 animate-fade-in">
      {/* Back Header */}
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-white transition uppercase font-bold"
        >
          <ChevronLeft className="w-4 h-4 text-sky-400" /> &lt; Go Back
        </button>
        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold">
          COMPLIANCE CONTROL TERMINAL v1.1
        </span>
      </div>

      {loading && (
        <div className="text-center py-24 glass-panel border border-white/5 rounded-2xl">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-sky-400 border-t-transparent mx-auto mb-4"></div>
          <p className="text-slate-400 font-mono text-xs">Querying evaluator schema and criterion weights...</p>
        </div>
      )}

      {error && (
        <div className="p-8 bg-red-500/5 border border-red-500/25 rounded-2xl text-center max-w-lg mx-auto mb-8 shadow-xl">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white mb-2">Failed to Load Rubric</h3>
          <p className="text-slate-350 text-xs mb-6 font-mono">{error}</p>
          <button
            onClick={onBack}
            className="px-5 py-2.5 bg-slate-900 border border-white/10 hover:border-white/20 text-white rounded-xl font-mono text-xs transition-all mx-auto font-bold"
          >
            Return to Registry
          </button>
        </div>
      )}

      {details && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left panel: Info & Rubric Preview (5 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-slate-900 border-2 border-slate-850 rounded-3xl p-6 shadow-[6px_6px_0px_0px_rgba(14,165,233,0.1)] relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/5 blur-2xl rounded-full"></div>
              
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-sky-500/20 bg-sky-500/10 text-sky-400 uppercase tracking-wide">
                {details.type}
              </span>
              
              <h2 className="text-2xl font-bold text-white mt-4 mb-2">
                {details.name}
              </h2>
              <p className="text-[10px] font-mono text-slate-500 mb-6 uppercase tracking-wider">
                WORKSPACE ID: {details.assignment_id}
              </p>

              {details.type === "code" && (
                <div className="flex items-center gap-2 text-xs text-slate-300 font-mono border-t border-white/5 pt-4">
                  <Code2 className="w-4 h-4 text-emerald-400" />
                  <span>Target Compiler:</span>
                  <span className="text-white font-bold uppercase bg-slate-950 px-2 py-0.5 rounded border border-white/5 text-[10px]">
                    {details.language || "any"}
                  </span>
                </div>
              )}
            </div>

            {/* Rubric Card */}
            <div className="bg-slate-900 border-2 border-slate-850 rounded-3xl p-6 shadow-[6px_6px_0px_0px_rgba(14,165,233,0.1)]">
              <h3 className="text-xs font-mono font-bold text-slate-350 border-b border-white/5 pb-3.5 mb-4 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 text-glow-amber animate-pulse" /> AI Evaluation Criteria
              </h3>

              <div className="space-y-3">
                {details.rubric && details.rubric.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start gap-4 text-xs font-mono p-3 rounded-xl bg-slate-950/80 border border-white/5">
                    <div className="flex gap-2">
                      <span className="text-slate-500 text-[10px] mt-0.5">[{idx + 1}]</span>
                      <span className="text-slate-300 leading-relaxed">{item.criterion}</span>
                    </div>
                    <span className="text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-lg text-[10px] whitespace-nowrap shadow-sm">
                      {item.max_points} pts
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-white/5 flex justify-between items-center text-xs font-mono text-slate-400 font-bold">
                <span>Maximum Target Score:</span>
                <span className="text-white text-sm">
                  {details.rubric ? details.rubric.reduce((acc, curr) => acc + curr.max_points, 0) : 0} Points
                </span>
              </div>
            </div>
          </div>

          {/* Right panel: Submission Input Form (8 cols) */}
          <div className="lg:col-span-8">
            <form onSubmit={handleFormSubmit} className="h-full flex flex-col">
              <div className="bg-slate-900 border-2 border-slate-850 rounded-3xl p-6 flex flex-col flex-1 shadow-[8px_8px_0px_0px_rgba(14,165,233,0.12)] relative">
                
                <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/5">
                  <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    Submission Environment
                  </h3>
                  {details.type === "code" && (
                    <span className="text-[10px] font-mono text-slate-500 font-semibold bg-slate-950 px-2.5 py-0.5 rounded-lg border border-white/5">
                      Line Count: {lineCount}
                    </span>
                  )}
                  {details.type === "text" && (
                    <span className="text-[10px] font-mono text-slate-500 font-semibold bg-slate-950 px-2.5 py-0.5 rounded-lg border border-white/5">
                      Word Count: {wordCount}
                    </span>
                  )}
                  {details.type === "document" && fileName && (
                    <span className="text-[10px] font-mono text-sky-400 max-w-[240px] truncate font-semibold bg-sky-500/10 px-2.5 py-0.5 rounded-lg border border-sky-500/20">
                      File: {fileName}
                    </span>
                  )}
                </div>

                {/* Input Fields */}
                <div className="flex-1 min-h-[380px] flex flex-col">
                  {/* TYPE: CODE EDITOR */}
                  {details.type === "code" && (
                    <div className="flex flex-1 rounded-xl bg-slate-950 border border-white/5 font-mono text-sm relative overflow-hidden select-text shadow-inner">
                      {/* Line Number Gutter */}
                      <div
                        ref={lineGutterRef}
                        className="w-12 bg-[#090d16] border-r border-white/5 py-4 text-right pr-3 select-none text-slate-650 opacity-40 overflow-hidden font-mono"
                        style={{ height: "420px" }}
                      >
                        {Array.from({ length: lineCount }).map((_, i) => (
                          <div key={i} className="leading-6 text-[11px]">{i + 1}</div>
                        ))}
                      </div>
                      {/* Code Textarea */}
                      <textarea
                        ref={textareaRef}
                        value={submissionText}
                        onChange={handleCodeChange}
                        onScroll={handleScroll}
                        placeholder={`// Write your ${details.language || "code"} solution here...\n\nfunction solve() {\n  // your code\n}`}
                        className="flex-1 bg-transparent text-slate-200 p-4 leading-6 focus:outline-none resize-none overflow-y-auto font-mono text-[13px] placeholder-slate-700"
                        style={{ height: "420px" }}
                        spellCheck="false"
                      />
                    </div>
                  )}

                  {/* TYPE: DOCUMENT DROPZONE */}
                  {details.type === "document" && (
                    <div className="flex-1 flex flex-col gap-5">
                      <div
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        className={`flex-1 min-h-[220px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-8 text-center cursor-pointer transition-all duration-300 ${
                          dragActive
                            ? "border-sky-400 bg-sky-500/10 text-sky-400"
                            : "border-white/10 bg-slate-950/40 hover:border-white/20 hover:bg-slate-900/10"
                        }`}
                        onClick={() => document.getElementById("file-input").click()}
                      >
                        <input
                          id="file-input"
                          type="file"
                          accept=".txt,.md,.py,.js,.pdf,.json"
                          onChange={handleFileInput}
                          className="hidden"
                        />
                        <Upload className={`w-12 h-12 mb-4 transition-colors ${dragActive ? "text-sky-400" : "text-slate-500"}`} />
                        <h4 className="text-white font-bold text-sm mb-1.5">
                          Drag & drop document or click to browse
                        </h4>
                        <p className="text-[11px] text-slate-500 max-w-sm font-mono leading-relaxed">
                          Acceptable file formats: .txt, .md, .py, .js, .json, .pdf (Plain Text extracts)
                        </p>
                      </div>

                      {/* Document Contents Preview */}
                      {submissionText && (
                        <div className="flex flex-col border border-white/5 rounded-xl bg-slate-950 overflow-hidden shadow-inner">
                          <div className="bg-[#090d16] px-4 py-2 border-b border-white/5 flex justify-between items-center text-[10px] font-mono text-slate-400 font-semibold">
                            <span className="flex items-center gap-1.5"><FileCode className="w-3.5 h-3.5 text-sky-400" /> Extracted Stream Preview</span>
                            <span>{submissionText.length} characters</span>
                          </div>
                          <textarea
                            value={submissionText}
                            onChange={(e) => setSubmissionText(e.target.value)}
                            className="bg-transparent text-slate-350 p-4 h-48 focus:outline-none resize-none font-mono text-[12px] leading-6 overflow-y-auto"
                            spellCheck="false"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* TYPE: TEXTAREA */}
                  {details.type === "text" && (
                    <textarea
                      value={submissionText}
                      onChange={handleTextChange}
                      placeholder="Write your analysis, reflection, or essay submission here in plain text..."
                      className="flex-1 w-full bg-slate-950 text-slate-200 border border-white/5 rounded-xl p-5 focus:outline-none focus:border-white/10 font-mono text-sm leading-6 resize-none placeholder-slate-700 shadow-inner"
                      style={{ height: "420px" }}
                      spellCheck="true"
                    />
                  )}
                </div>

                {/* Form Buttons */}
                <div className="mt-6 pt-4 border-t border-white/5 flex flex-col sm:flex-row gap-3 justify-between items-center">
                  <div className="text-[10px] text-slate-500 font-mono font-medium">
                    Please audit all compliance parameters before sending to inference.
                  </div>
                  <button
                    type="submit"
                    disabled={!submissionText.trim()}
                    className={`w-full sm:w-auto px-6 py-3.5 rounded-xl font-mono text-xs font-black transition-all duration-200 flex items-center justify-center gap-2 ${
                      submissionText.trim()
                        ? "bg-emerald-400 text-slate-950 shadow-[0_4px_0_0_#059669] hover:shadow-[0_2px_0_0_#059669] hover:translate-y-[2px] active:translate-y-[4px] active:shadow-none cursor-pointer"
                        : "bg-slate-850 border-2 border-slate-800 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" /> Run Gemma Compliance evaluation &rarr;
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

