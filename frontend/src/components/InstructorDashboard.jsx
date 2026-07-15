import React, { useState } from "react";
import {
  Plus, Trash2, CheckCircle, AlertCircle,
  FileText, Terminal, BookOpen, Hash, Award,
  ChevronRight, Info, Calendar, FolderOpen,
} from "lucide-react";
import { API_BASE } from "../api";
import { setSupplement } from "../utils/storage";

/* ─── Helpers ─────────────────────────────────────────────── */
const TYPE_OPTIONS = [
  { value: "code",     label: "Code / Programming",   icon: Terminal, color: "#10b981", badge: "rgba(16,185,129,0.1)",  border: "rgba(16,185,129,0.2)"  },
  { value: "document", label: "Document (.txt, .md)",  icon: FileText, color: "var(--c-accent)", badge: "var(--c-card-hover)", border: "var(--c-border-h)" },
  { value: "text",     label: "Reflective Text",       icon: BookOpen, color: "var(--c-amber)",  badge: "var(--c-amber-bg)", border: "rgba(245,158,11,0.25)" },
];

const inputStyle = {
  background:   "var(--c-surface-2)",
  border:       "1px solid var(--c-border)",
  color:        "var(--c-text)",
  borderRadius: "12px",
  outline:      "none",
  transition:   "all 0.15s ease",
  width:        "100%",
  padding:      "10px 14px",
  fontSize:     "14px",
};

function ThemedInput({ ...props }) {
  return (
    <input
      {...props}
      style={inputStyle}
      onFocus={(e) => { e.target.style.borderColor = "var(--c-accent)"; e.target.style.boxShadow = "0 0 0 2px var(--c-accent-sh)"; }}
      onBlur={(e)  => { e.target.style.borderColor = "var(--c-border)";  e.target.style.boxShadow = "none"; }}
    />
  );
}

function ThemedSelect({ children, ...props }) {
  return (
    <select
      {...props}
      style={{ ...inputStyle, fontFamily: "'JetBrains Mono', monospace", cursor: "pointer" }}
      onFocus={(e) => { e.target.style.borderColor = "var(--c-accent)"; e.target.style.boxShadow = "0 0 0 2px var(--c-accent-sh)"; }}
      onBlur={(e)  => { e.target.style.borderColor = "var(--c-border)";  e.target.style.boxShadow = "none"; }}
    >
      {children}
    </select>
  );
}

const SectionHeader = ({ color, title }) => (
  <div className="px-5 py-3.5 border-b flex items-center gap-2.5" style={{ borderColor: "var(--c-border)" }}>
    <div className="w-1.5 h-4 rounded-full" style={{ background: color }} />
    <h2 className="text-xs font-mono font-black uppercase tracking-widest" style={{ color: "var(--c-text)" }}>{title}</h2>
  </div>
);

const Label = ({ children }) => (
  <label className="block text-[10px] font-mono font-bold uppercase tracking-widest mb-2"
    style={{ color: "var(--c-text-3)" }}>{children}</label>
);

/* ─── Component ───────────────────────────────────────────── */
export default function InstructorDashboard() {
  const [name,     setName]     = useState("");
  const [subject,  setSubject]  = useState("");
  const [deadline, setDeadline] = useState("");
  const [type,     setType]     = useState("code");
  const [language, setLanguage] = useState("");
  const [rubric,   setRubric]   = useState([{ criterion: "", max_points: 10 }]);
  const [status,   setStatus]   = useState({ type: "", message: "" });
  const [loading,  setLoading]  = useState(false);

  /* ── Rubric handlers ── */
  const addCriterion    = () => setRubric([...rubric, { criterion: "", max_points: 10 }]);
  const removeCriterion = (i) => setRubric(rubric.filter((_, idx) => idx !== i));
  const updateRubric    = (i, field, val) => {
    const next = [...rubric];
    next[i] = { ...next[i], [field]: val };
    setRubric(next);
  };

  const totalPoints = rubric.reduce((acc, r) => acc + (parseFloat(r.max_points) || 0), 0);
  const filledCount = rubric.filter((r) => r.criterion.trim()).length;

  /* ── Submit ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) { setStatus({ type: "error", message: "Assignment name is required." }); return; }

    const validRubric = rubric
      .filter((r) => r.criterion.trim())
      .map((r) => ({ ...r, max_points: parseFloat(r.max_points) || 0 }));

    if (!validRubric.length) { setStatus({ type: "error", message: "At least one grading criterion is required." }); return; }

    const payload = { name: name.trim(), type, rubric: validRubric };
    if (type === "code") payload.language = language.trim() || "any";

    setLoading(true);
    setStatus({ type: "", message: "" });
    try {
      const res  = await fetch(`${API_BASE}/api/assignments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to create assignment");

      // Store subject + deadline in localStorage supplement
      setSupplement(data.assignment_id, {
        subject:  subject.trim() || "General",
        deadline: deadline || null,
        createdAt: new Date().toISOString(),
      });

      setStatus({ type: "success", message: `"${data.name}" published successfully under "${subject.trim() || "General"}".` });
      setName(""); setSubject(""); setDeadline(""); setType("code"); setLanguage("");
      setRubric([{ criterion: "", max_points: 10 }]);
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const selectedType = TYPE_OPTIONS.find((t) => t.value === type);
  const TypeIcon     = selectedType?.icon || FileText;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 animate-fade-in">

      {/* ── Page header ── */}
      <div className="flex items-start justify-between mb-7">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 rounded-xl border" style={{ background: "var(--c-amber-bg)", borderColor: "rgba(245,158,11,0.25)", color: "var(--c-amber)" }}>
              <Award className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-black" style={{ color: "var(--c-text)" }}>Instructor Dashboard</h1>
          </div>
          <p className="text-sm ml-12" style={{ color: "var(--c-text-3)" }}>
            Build and publish rubric-based assignments for Gemma AI evaluation.
          </p>
        </div>

        {/* Total points pill */}
        <div className="flex-shrink-0 rounded-2xl px-5 py-3 border text-center"
          style={{ background: "var(--c-surface)", borderColor: "var(--c-border)" }}>
          <p className="text-[9px] font-mono uppercase tracking-widest mb-0.5" style={{ color: "var(--c-text-3)" }}>Total Points</p>
          <p className="text-2xl font-black" style={{ color: "var(--c-accent)" }}>{totalPoints}</p>
        </div>
      </div>

      {/* ── Status toast ── */}
      {status.message && (
        <div
          className="mb-6 p-4 rounded-2xl flex items-center gap-3 border animate-fade-in"
          style={{
            background:   status.type === "error" ? "rgba(239,68,68,0.06)"   : "rgba(16,185,129,0.06)",
            borderColor:  status.type === "error" ? "rgba(239,68,68,0.25)"   : "rgba(16,185,129,0.25)",
            color:        status.type === "error" ? "var(--c-danger)"         : "var(--c-success)",
          }}
        >
          {status.type === "error" ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle className="w-4 h-4 shrink-0" />}
          <span className="text-xs font-semibold flex-1">{status.message}</span>
          <button
            onClick={() => setStatus({ type: "", message: "" })}
            className="text-[10px] font-mono font-bold opacity-50 hover:opacity-100 transition-opacity"
          >DISMISS</button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

          {/* ── LEFT column ── */}
          <div className="lg:col-span-2 flex flex-col gap-5">

            {/* Assignment Details */}
            <div className="rounded-2xl overflow-hidden border" style={{ background: "var(--c-surface)", borderColor: "var(--c-border)" }}>
              <SectionHeader color="var(--c-accent)" title="Assignment Details" />
              <div className="p-5 space-y-4">

                {/* Name */}
                <div>
                  <Label>Assignment Name</Label>
                  <ThemedInput
                    type="text" value={name} onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Lab 4: Binary Search Trees"
                  />
                </div>

                {/* Subject */}
                <div>
                  <Label>Subject / Course</Label>
                  <div className="relative">
                    <FolderOpen className="absolute left-3.5 top-3 w-4 h-4" style={{ color: "var(--c-text-3)" }} />
                    <ThemedInput
                      type="text" value={subject} onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g., CS101 - Data Structures"
                      style={{ ...inputStyle, paddingLeft: "38px" }}
                    />
                  </div>
                </div>

                {/* Deadline */}
                <div>
                  <Label>Submission Deadline</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-3 w-4 h-4 pointer-events-none z-10" style={{ color: "var(--c-text-3)" }} />
                    <input
                      type="datetime-local"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      style={{ ...inputStyle, paddingLeft: "38px", colorScheme: "dark" }}
                      onFocus={(e) => { e.target.style.borderColor = "var(--c-accent)"; e.target.style.boxShadow = "0 0 0 2px var(--c-accent-sh)"; }}
                      onBlur={(e)  => { e.target.style.borderColor = "var(--c-border)";  e.target.style.boxShadow = "none"; }}
                    />
                  </div>
                </div>

                {/* Type — visual radio */}
                <div>
                  <Label>Submission Type</Label>
                  <div className="space-y-2">
                    {TYPE_OPTIONS.map(({ value, label, icon: Icon, color, badge, border }) => {
                      const active = type === value;
                      return (
                        <button
                          key={value} type="button" onClick={() => setType(value)}
                          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all text-left"
                          style={{
                            background:   active ? badge  : "var(--c-surface-2)",
                            borderColor:  active ? border : "var(--c-border)",
                            color:        active ? color  : "var(--c-text-3)",
                          }}
                        >
                          <Icon className="w-4 h-4 flex-shrink-0" style={{ color: active ? color : "var(--c-text-3)" }} />
                          <span>{label}</span>
                          {active && <ChevronRight className="w-3.5 h-3.5 ml-auto" style={{ color }} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Language */}
                {type === "code" && (
                  <div className="animate-fade-in">
                    <Label>Target Language <span className="normal-case opacity-50">(optional)</span></Label>
                    <ThemedInput
                      type="text" value={language} onChange={(e) => setLanguage(e.target.value)}
                      placeholder="e.g., Python, JavaScript, Java"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Live Preview */}
            <div className="rounded-2xl overflow-hidden border" style={{ background: "var(--c-surface)", borderColor: "var(--c-border)" }}>
              <SectionHeader color="var(--c-text-3)" title="Preview" />
              <div className="p-5 space-y-2.5">
                {[
                  { label: "Name",    value: name    || <span style={{ color: "var(--c-text-3)", fontWeight: 400 }}>Untitled</span>                },
                  { label: "Subject", value: subject || <span style={{ color: "var(--c-text-3)", fontWeight: 400 }}>General</span>                 },
                  { label: "Type",    value: <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded border"
                    style={{ color: selectedType?.color, background: selectedType?.badge, borderColor: selectedType?.border }}>
                    {selectedType?.label.toUpperCase()}</span> },
                  { label: "Deadline",value: deadline ? new Date(deadline).toLocaleString("en-PK") : <span style={{ color: "var(--c-text-3)", fontWeight: 400 }}>Not set</span> },
                  { label: "Criteria",value: filledCount },
                  { label: "Points",  value: <span style={{ color: "var(--c-accent)", fontWeight: 900 }}>{totalPoints}</span> },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center gap-2">
                    <span className="text-[10px] font-mono w-16 flex-shrink-0" style={{ color: "var(--c-text-3)" }}>{label}</span>
                    <span className="text-xs font-bold flex-1 min-w-0 truncate" style={{ color: "var(--c-text)" }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── RIGHT column — Rubric ── */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl overflow-hidden border flex flex-col h-full" style={{ background: "var(--c-surface)", borderColor: "var(--c-border)" }}>
              <div className="px-5 py-3.5 border-b flex items-center justify-between" style={{ borderColor: "var(--c-border)" }}>
                <div className="flex items-center gap-2.5">
                  <div className="w-1.5 h-4 rounded-full" style={{ background: "var(--c-amber)" }} />
                  <h2 className="text-xs font-mono font-black uppercase tracking-widest" style={{ color: "var(--c-text)" }}>Rubric Criteria</h2>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-mono" style={{ color: "var(--c-text-3)" }}>
                  <Info className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Clear descriptions improve AI accuracy</span>
                </div>
              </div>

              {/* Criteria list */}
              <div className="p-5 flex-1 space-y-3 overflow-y-auto">
                {rubric.map((item, index) => (
                  <div
                    key={index}
                    className="group flex items-start gap-3 rounded-xl p-3 border transition-all"
                    style={{ background: "var(--c-surface-2)", borderColor: "var(--c-border)" }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--c-border-h)"}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--c-border)"}
                  >
                    {/* Row number */}
                    <div
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-mono font-black flex-shrink-0 mt-1.5"
                      style={{ background: "var(--c-card-hover)", border: "1px solid var(--c-border-h)", color: "var(--c-accent)" }}
                    >
                      {index + 1}
                    </div>

                    {/* Criterion */}
                    <div className="flex-1 min-w-0 space-y-2">
                      <input
                        type="text" value={item.criterion}
                        onChange={(e) => updateRubric(index, "criterion", e.target.value)}
                        placeholder="Describe what will be graded..."
                        className="w-full px-3 py-2 text-xs rounded-lg outline-none transition-all"
                        style={{ background: "var(--c-surface)", border: "1px solid var(--c-border)", color: "var(--c-text)" }}
                        onFocus={(e) => { e.target.style.borderColor = "var(--c-accent)"; e.target.style.boxShadow = "0 0 0 1px var(--c-accent-sh)"; }}
                        onBlur={(e)  => { e.target.style.borderColor = "var(--c-border)";  e.target.style.boxShadow = "none"; }}
                      />
                      <div className="flex items-center gap-2">
                        <Hash className="w-3 h-3" style={{ color: "var(--c-text-3)" }} />
                        <input
                          type="number" min="0.5" step="0.5" value={item.max_points}
                          onChange={(e) => updateRubric(index, "max_points", e.target.value)}
                          className="w-20 px-2.5 py-1.5 rounded-lg text-xs font-mono font-black text-center outline-none transition-all"
                          style={{ background: "var(--c-surface)", border: "1px solid var(--c-border)", color: "var(--c-amber)" }}
                          onFocus={(e) => { e.target.style.borderColor = "var(--c-amber)"; }}
                          onBlur={(e)  => { e.target.style.borderColor = "var(--c-border)"; }}
                        />
                        <span className="text-[10px] font-mono" style={{ color: "var(--c-text-3)" }}>pts</span>
                        {totalPoints > 0 && (
                          <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "var(--c-border)" }}>
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${Math.min(100, ((parseFloat(item.max_points)||0) / totalPoints) * 100)}%`,
                                background: "linear-gradient(to right, var(--c-accent), var(--c-amber))",
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Remove btn */}
                    {rubric.length > 1 && (
                      <button
                        type="button" onClick={() => removeCriterion(index)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg transition-all mt-1 flex-shrink-0"
                        style={{ color: "var(--c-text-3)" }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = "var(--c-danger)"; e.currentTarget.style.background = "rgba(239,68,68,0.08)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = "var(--c-text-3)"; e.currentTarget.style.background = "transparent"; }}
                        title="Remove criterion"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}

                {/* Add criterion */}
                <button
                  type="button" onClick={addCriterion}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-mono font-bold border border-dashed transition-all"
                  style={{ borderColor: "var(--c-border)", color: "var(--c-text-3)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--c-accent)"; e.currentTarget.style.color = "var(--c-accent)"; e.currentTarget.style.background = "var(--c-card-hover)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--c-border)";  e.currentTarget.style.color = "var(--c-text-3)"; e.currentTarget.style.background = "transparent"; }}
                >
                  <Plus className="w-4 h-4" /> Add Criterion
                </button>
              </div>

              {/* Publish footer */}
              <div className="px-5 py-4 border-t flex items-center justify-between"
                style={{ borderColor: "var(--c-border)", background: "var(--c-surface-2)" }}>
                <span className="text-xs font-mono" style={{ color: "var(--c-text-3)" }}>
                  {filledCount} / {rubric.length} criteria filled
                </span>
                <button
                  type="submit" disabled={loading}
                  className="flex items-center gap-2.5 px-6 py-2.5 rounded-xl text-sm font-black transition-all"
                  style={loading ? {
                    background:   "var(--c-surface)",
                    color:        "var(--c-text-3)",
                    border:       "1px solid var(--c-border)",
                    cursor:       "not-allowed",
                  } : {
                    background:   "var(--c-accent)",
                    color:        "#fff",
                    boxShadow:    "0 4px 0 0 var(--c-accent-h)",
                    cursor:       "pointer",
                  }}
                  onMouseEnter={(e) => { if (!loading) { e.currentTarget.style.transform = "translateY(2px)"; e.currentTarget.style.boxShadow = "0 2px 0 0 var(--c-accent-h)"; } }}
                  onMouseLeave={(e) => { if (!loading) { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 0 0 var(--c-accent-h)"; } }}
                >
                  {loading ? (
                    <><span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> Publishing...</>
                  ) : (
                    <><CheckCircle className="w-4 h-4" /> Publish Assignment</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
