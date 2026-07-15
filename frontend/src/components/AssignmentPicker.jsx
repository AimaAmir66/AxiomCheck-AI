import React, { useEffect, useState } from "react";
import { getAssignments } from "../api";
import { getSupplements, getSubmission } from "../utils/storage";
import {
  Terminal, FileText, BookOpen,
  RefreshCw, AlertTriangle, Cpu,
  ChevronRight, Clock, CheckCircle2, FolderOpen,
} from "lucide-react";

/* ─── Type config ─────────────────────────────────────────── */
const TYPE_CFG = {
  code:     { Icon: Terminal, color: "#10b981", label: "CODE",       accent: "rgba(16,185,129,0.1)",  border: "rgba(16,185,129,0.2)"  },
  document: { Icon: FileText, color: "var(--c-accent)", label: "DOC", accent: "var(--c-card-hover)", border: "var(--c-border-h)"     },
  text:     { Icon: BookOpen, color: "var(--c-amber)", label: "TEXT", accent: "var(--c-amber-bg)",   border: "rgba(245,158,11,0.25)" },
};
const getCfg = (type) => TYPE_CFG[type] || TYPE_CFG.document;

/* ─── Deadline helpers ─────────────────────────────────────── */
function deadlineInfo(deadlineStr) {
  if (!deadlineStr) return null;
  const now  = new Date();
  const due  = new Date(deadlineStr);
  const diff = due - now; // ms

  const fmt = (d) => {
    const opts = { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" };
    return d.toLocaleDateString("en-PK", opts);
  };

  if (diff < 0) return { label: "OVERDUE",           color: "var(--c-danger)",  bg: "rgba(239,68,68,0.08)"   };
  if (diff < 3600_000)   return { label: `Due < 1h`,      color: "#f97316", bg: "rgba(249,115,22,0.08)" };
  if (diff < 86400_000)  return { label: `Due ${fmt(due)}`, color: "#f97316", bg: "rgba(249,115,22,0.06)" };
  if (diff < 7*86400_000) return { label: `Due ${fmt(due)}`, color: "var(--c-amber)", bg: "var(--c-amber-bg)" };
  return { label: `Due ${fmt(due)}`, color: "var(--c-text-3)", bg: "transparent" };
}

/* ─── Score badge color ────────────────────────────────────── */
function scoreColor(pct) {
  if (pct >= 75) return { text: "#10b981", bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.25)" };
  if (pct >= 50) return { text: "var(--c-amber)", bg: "var(--c-amber-bg)", border: "rgba(245,158,11,0.25)" };
  return { text: "var(--c-danger)", bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.25)" };
}

/* ─── Single Assignment Card ──────────────────────────────── */
function AssignmentCard({ assignment, onSelect, userEmail }) {
  const cfg        = getCfg(assignment.type);
  const { Icon }   = cfg;
  const supplement = assignment._supplement || {};
  const dl         = deadlineInfo(supplement.deadline);
  const submission = userEmail ? getSubmission(userEmail, assignment.assignment_id) : null;
  const scoreClr   = submission ? scoreColor(submission.percent) : null;

  return (
    <button
      onClick={() => onSelect(assignment)}
      className="group text-left w-full relative rounded-2xl p-4 flex items-center gap-4 transition-all duration-200 focus:outline-none"
      style={{
        background:   "var(--c-surface)",
        border:       "1px solid var(--c-border)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = cfg.border;
        e.currentTarget.style.transform   = "translate(-2px,-2px)";
        e.currentTarget.style.boxShadow   = `3px 3px 0 0 ${cfg.accent}`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--c-border)";
        e.currentTarget.style.transform   = "none";
        e.currentTarget.style.boxShadow   = "none";
      }}
    >
      {/* Score badge — top-right corner */}
      {submission && (
        <div
          className="absolute top-3 right-3 text-[10px] font-mono font-black px-2 py-0.5 rounded-lg border"
          style={{ color: scoreClr.text, background: scoreClr.bg, borderColor: scoreClr.border }}
        >
          {submission.score}/{submission.maxScore} ({submission.percent}%)
        </div>
      )}

      {/* Icon box */}
      <div
        className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl border"
        style={{ background: cfg.accent, borderColor: cfg.border }}
      >
        <Icon className="w-5 h-5" style={{ color: cfg.color }} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pr-2">
        {/* Top row: type badge + lang */}
        <div className="flex items-center gap-1.5 mb-0.5">
          <span
            className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border"
            style={{ color: cfg.color, background: cfg.accent, borderColor: cfg.border }}
          >
            {cfg.label}
          </span>
          {assignment.type === "code" && assignment.language && (
            <span
              className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border uppercase"
              style={{ color: "var(--c-text-3)", background: "var(--c-surface-2)", borderColor: "var(--c-border)" }}
            >
              {assignment.language}
            </span>
          )}
          {submission && (
            <CheckCircle2 className="w-3 h-3 ml-0.5" style={{ color: "#10b981" }} />
          )}
        </div>

        {/* Name */}
        <h3
          className="text-sm font-bold truncate transition-colors leading-tight"
          style={{ color: "var(--c-text)" }}
        >
          {assignment.name}
        </h3>

        {/* Deadline or submission info */}
        <div className="flex items-center gap-2 mt-1">
          {dl ? (
            <span
              className="flex items-center gap-1 text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded"
              style={{ color: dl.color, background: dl.bg }}
            >
              <Clock className="w-2.5 h-2.5" />
              {dl.label}
            </span>
          ) : submission ? (
            <span className="text-[10px] font-mono" style={{ color: "var(--c-text-3)" }}>
              Submitted {new Date(submission.submittedAt).toLocaleDateString("en-PK", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
            </span>
          ) : (
            <span className="text-[10px] font-mono" style={{ color: "var(--c-text-3)" }}>
              No deadline set
            </span>
          )}
        </div>
      </div>

      {/* Arrow */}
      <ChevronRight className="w-4 h-4 flex-shrink-0 transition-colors"
        style={{ color: "var(--c-text-3)" }} />
    </button>
  );
}

/* ─── Subject section ─────────────────────────────────────── */
function SubjectSection({ subject, assignments, onSelect, userEmail }) {
  return (
    <div>
      {/* Section header */}
      <div className="flex items-center gap-3 mb-3">
        <div className="flex items-center gap-2">
          <FolderOpen className="w-4 h-4" style={{ color: "var(--c-accent)" }} />
          <h2 className="text-xs font-mono font-black uppercase tracking-widest" style={{ color: "var(--c-text-2)" }}>
            {subject}
          </h2>
        </div>
        <div className="flex-1 h-px" style={{ background: "var(--c-border)" }} />
        <span className="text-[10px] font-mono" style={{ color: "var(--c-text-3)" }}>
          {assignments.length} assignment{assignments.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
        {assignments.map((a) => (
          <AssignmentCard key={a.assignment_id} assignment={a} onSelect={onSelect} userEmail={userEmail} />
        ))}
      </div>
    </div>
  );
}

/* ─── Main Component ──────────────────────────────────────── */
export default function AssignmentPicker({ onSelectAssignment, user }) {
  const [assignments, setAssignments] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);

  const fetchList = async () => {
    setLoading(true);
    setError(null);
    try {
      const data        = await getAssignments();
      const supplements = getSupplements();
      // Merge API data with localStorage supplements
      const enriched = data.map((a) => ({ ...a, _supplement: supplements[a.assignment_id] || {} }));
      setAssignments(enriched);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchList(); }, []);

  // Group assignments by subject
  const grouped = React.useMemo(() => {
    const map = {};
    assignments.forEach((a) => {
      const subject = a._supplement?.subject?.trim() || "General";
      if (!map[subject]) map[subject] = [];
      map[subject].push(a);
    });
    return map;
  }, [assignments]);

  const userEmail = user?.email;

  /* ── Loading skeletons ── */
  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-10 px-4 animate-fade-in">
        <PageHeader onRefresh={fetchList} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-8">
          {[1,2,3,4,5,6].map((i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  /* ── Error ── */
  if (error) {
    return (
      <div className="max-w-5xl mx-auto py-10 px-4 animate-fade-in">
        <PageHeader onRefresh={fetchList} />
        <div className="mt-10 p-8 rounded-2xl text-center max-w-md mx-auto border"
          style={{ background: "rgba(239,68,68,0.05)", borderColor: "rgba(239,68,68,0.2)" }}>
          <AlertTriangle className="w-10 h-10 mx-auto mb-3" style={{ color: "var(--c-danger)" }} />
          <h3 className="text-base font-bold mb-1" style={{ color: "var(--c-text)" }}>API Connection Failed</h3>
          <p className="text-xs mb-5 font-mono leading-relaxed" style={{ color: "var(--c-text-3)" }}>{error}</p>
          <button
            onClick={fetchList}
            className="px-5 py-2.5 rounded-xl text-xs font-mono font-black flex items-center gap-2 mx-auto transition-all"
            style={{
              background: "var(--c-accent)",
              color: "#fff",
              boxShadow: "0 3px 0 0 var(--c-accent-h)",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(2px)"; e.currentTarget.style.boxShadow = "0 1px 0 0 var(--c-accent-h)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 3px 0 0 var(--c-accent-h)"; }}
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry Connection
          </button>
        </div>
      </div>
    );
  }

  /* ── Empty ── */
  if (assignments.length === 0) {
    return (
      <div className="max-w-5xl mx-auto py-10 px-4 animate-fade-in">
        <PageHeader onRefresh={fetchList} />
        <div className="mt-10 text-center py-16 rounded-2xl border border-dashed max-w-md mx-auto"
          style={{ borderColor: "var(--c-border)" }}>
          <Cpu className="w-10 h-10 mx-auto mb-3" style={{ color: "var(--c-text-3)" }} />
          <h3 className="text-base font-bold mb-1" style={{ color: "var(--c-text)" }}>No Active Assignments</h3>
          <p className="text-sm mb-5" style={{ color: "var(--c-text-3)" }}>
            No assignments registered yet.
          </p>
          <button
            onClick={fetchList}
            className="px-5 py-2 rounded-xl text-xs font-mono font-bold transition-all border"
            style={{ color: "var(--c-text-2)", background: "var(--c-surface)", borderColor: "var(--c-border)" }}
          >
            Check Again
          </button>
        </div>
      </div>
    );
  }

  /* ── Main list ── */
  return (
    <div className="max-w-5xl mx-auto py-10 px-4 animate-fade-in">
      <PageHeader onRefresh={fetchList} />

      {/* Sections by subject */}
      <div className="mt-8 space-y-2">
        {/* Sort: General last */}
        {Object.keys(grouped)
          .sort((a, b) => (a === "General" ? 1 : b === "General" ? -1 : a.localeCompare(b)))
          .map((subject) => (
            <SubjectSection
              key={subject}
              subject={subject}
              assignments={grouped[subject]}
              onSelect={onSelectAssignment}
              userEmail={userEmail}
            />
          ))
        }
      </div>

      {/* Footer count */}
      <p className="text-center text-[11px] font-mono mt-6" style={{ color: "var(--c-text-3)" }}>
        {assignments.length} assignment{assignments.length !== 1 ? "s" : ""} &bull; {Object.keys(grouped).length} subject{Object.keys(grouped).length !== 1 ? "s" : ""}
      </p>
    </div>
  );
}

/* ─── Page header ─────────────────────────────────────────── */
function PageHeader({ onRefresh }) {
  return (
    <div className="text-center">
      {/* Sync button — small, subtle, no compliance pill */}
      <div className="flex justify-center mb-5">
        <button
          onClick={onRefresh}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono font-semibold border transition-all"
          style={{
            background: "var(--c-surface)",
            borderColor: "var(--c-border)",
            color: "var(--c-text-3)",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--c-accent)"; e.currentTarget.style.color = "var(--c-accent)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--c-border)"; e.currentTarget.style.color = "var(--c-text-3)"; }}
        >
          <RefreshCw className="w-3 h-3" /> Refresh
        </button>
      </div>

      <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-3" style={{ color: "var(--c-text)" }}>
        Select{" "}
        <span style={{
          backgroundImage: "linear-gradient(135deg, var(--c-accent), #a78bfa, var(--c-amber))",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}>
          Assignment
        </span>
      </h1>

      <p className="max-w-md mx-auto text-sm" style={{ color: "var(--c-text-3)", textDecoration: "none" }}>
        Choose a workspace to submit your work. Gemma AI evaluates compliance against the rubric.
      </p>
    </div>
  );
}
