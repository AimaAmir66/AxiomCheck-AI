import React, { useState, useRef, useEffect } from "react";
import { submitGradingRequest } from "./api";
import AssignmentPicker    from "./components/AssignmentPicker";
import SubmissionPanel     from "./components/SubmissionPanel";
import GradingLoader       from "./components/GradingLoader";
import ResultDashboard     from "./components/ResultDashboard";
import InstructorDashboard from "./components/InstructorDashboard";
import LoginScreen         from "./components/LoginScreen";
import {
  GraduationCap, AlertTriangle, LogOut,
  Camera, ChevronDown, Palette,
} from "lucide-react";
import { getStoredTheme, storeTheme, recordSubmission } from "./utils/storage";

/* ══════════════════════════════════════════════════════════
   THEME CONFIG
   ══════════════════════════════════════════════════════════ */
const THEMES = [
  { id: "dark",  label: "Dark",  dot: "#7c3aed", bg: "#080b14" },
  { id: "light", label: "Light", dot: "#6d28d9", bg: "#f0eff8" },
  { id: "ocean", label: "Ocean", dot: "#0891b2", bg: "#020d18" },
  { id: "neon",  label: "Neon",  dot: "#a855f7", bg: "#07000f" },
];

/* ══════════════════════════════════════════════════════════
   LIVE CLOCK
   ══════════════════════════════════════════════════════════ */
function LiveClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const z  = (n) => n.toString().padStart(2, "0");
  const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const MONS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  return (
    <div className="hidden md:block text-right select-none">
      <div className="text-xs font-mono font-bold" style={{ color: "var(--c-text)" }}>
        {z(now.getHours())}:{z(now.getMinutes())}:{z(now.getSeconds())}
      </div>
      <div className="text-[10px] font-mono mt-0.5" style={{ color: "var(--c-text-3)" }}>
        {DAYS[now.getDay()]}, {z(now.getDate())} {MONS[now.getMonth()]} {now.getFullYear()}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   THEME SWITCHER
   ══════════════════════════════════════════════════════════ */
function ThemeSwitcher({ current, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const active = THEMES.find((t) => t.id === current) || THEMES[0];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        title="Change Theme"
        className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl border transition-all text-xs font-mono font-bold"
        style={{
          background: "var(--c-surface)",
          borderColor: open ? "var(--c-border-h)" : "var(--c-border)",
          color: "var(--c-text-2)",
        }}
      >
        <Palette className="w-4 h-4" />
        <span className="hidden sm:inline">{active.label}</span>
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-44 rounded-2xl shadow-2xl overflow-hidden z-50 animate-fade-in border"
          style={{ background: "var(--c-surface)", borderColor: "var(--c-border)" }}
        >
          <p className="px-3 pt-3 pb-1.5 text-[9px] font-mono font-bold uppercase tracking-widest"
            style={{ color: "var(--c-text-3)" }}>
            Color Theme
          </p>
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => { onChange(t.id); setOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 transition-all text-xs font-semibold"
              style={{
                color: current === t.id ? "var(--c-accent)" : "var(--c-text-2)",
                background: current === t.id ? "var(--c-card-hover)" : "transparent",
              }}
            >
              {/* Colour swatch */}
              <div className="flex-shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center"
                style={{ background: t.bg, borderColor: current === t.id ? t.dot : "transparent" }}>
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: t.dot }} />
              </div>
              {t.label}
              {current === t.id && (
                <span className="ml-auto text-[9px] font-mono font-bold" style={{ color: "var(--c-accent)" }}>
                  ACTIVE
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   PROFILE CHIP
   ══════════════════════════════════════════════════════════ */
function ProfileChip({ user, role, profileImage, onImageChange, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref     = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onImageChange(ev.target.result);
    reader.readAsDataURL(file);
    setOpen(false);
  };

  const isInstructor = role === "instructor";
  const roleColor    = isInstructor ? "var(--c-amber)" : "var(--c-accent)";

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-xl border transition-all"
        style={{
          background:   "var(--c-surface)",
          borderColor:  open ? "var(--c-border-h)" : "var(--c-border)",
        }}
      >
        {/* Avatar */}
        <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 border-2"
          style={{ borderColor: "var(--c-border-h)" }}>
          {profileImage ? (
            <img src={profileImage} alt="avatar" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sm font-black uppercase"
              style={{ background: isInstructor ? "rgba(245,158,11,0.12)" : "var(--c-card-hover)", color: roleColor }}>
              {user.name.charAt(0)}
            </div>
          )}
        </div>

        {/* Name + role */}
        <div className="text-left">
          <span className="block text-xs font-bold leading-none" style={{ color: "var(--c-text)" }}>
            {user.name}
          </span>
          <span className="block text-[9px] font-mono font-bold mt-0.5 uppercase tracking-widest"
            style={{ color: roleColor }}>
            {isInstructor ? "Instructor" : "Student"}
          </span>
        </div>

        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          style={{ color: "var(--c-text-3)" }} />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-52 rounded-2xl shadow-2xl overflow-hidden z-50 animate-fade-in border"
          style={{ background: "var(--c-surface)", borderColor: "var(--c-border)" }}
        >
          {/* Profile header */}
          <div className="px-4 py-3 border-b" style={{ borderColor: "var(--c-border)" }}>
            <p className="text-xs font-bold" style={{ color: "var(--c-text)" }}>{user.name}</p>
            <p className="text-[10px] font-mono mt-0.5" style={{ color: "var(--c-text-3)" }}>{user.email}</p>
            <span
              className="inline-block mt-1.5 text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border"
              style={{ color: roleColor, borderColor: isInstructor ? "rgba(245,158,11,0.25)" : "var(--c-border-h)",
                background: isInstructor ? "rgba(245,158,11,0.08)" : "var(--c-card-hover)" }}
            >
              {isInstructor ? "INSTRUCTOR" : "STUDENT"}
            </span>
          </div>

          {/* Upload photo */}
          <button
            onClick={() => fileRef.current.click()}
            className="w-full flex items-center gap-3 px-4 py-3 text-xs transition-colors"
            style={{ color: "var(--c-text-2)" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--c-card-hover)"; e.currentTarget.style.color = "var(--c-accent)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--c-text-2)"; }}
          >
            <Camera className="w-4 h-4" style={{ color: "var(--c-text-3)" }} />
            <span className="font-semibold">Change Profile Photo</span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />

          <div className="mx-4 border-t" style={{ borderColor: "var(--c-border)" }} />

          {/* Logout */}
          <button
            onClick={() => { setOpen(false); onLogout(); }}
            className="w-full flex items-center gap-3 px-4 py-3 text-xs transition-colors"
            style={{ color: "var(--c-danger)" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.06)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
          >
            <LogOut className="w-4 h-4" />
            <span className="font-bold">Log Out</span>
          </button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN APP
   ══════════════════════════════════════════════════════════ */
export default function App() {
  const [user,         setUser]         = useState(null);
  const [role,         setRole]         = useState(null);
  const [profileImage, setProfileImage] = useState(null);
  const [theme,        setTheme]        = useState(getStoredTheme);

  // Student view states
  const [view,               setView]               = useState("picker");
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [gradingResult,      setGradingResult]      = useState(null);
  const [gradingError,       setGradingError]       = useState(null);

  // Apply theme to <html> element so CSS vars take effect globally
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    storeTheme(theme);
  }, [theme]);

  /* ── Auth ── */
  const handleLogin  = (u, r) => { setUser(u); setRole(r); setView("picker"); };
  const handleLogout = () => {
    setUser(null); setRole(null); setProfileImage(null);
    setSelectedAssignment(null); setGradingResult(null);
    setGradingError(null); setView("picker");
  };

  /* ── Navigation ── */
  const handleSelectAssignment = (a) => { setSelectedAssignment(a); setView("detail"); };
  const handleBackToPicker     = ()  => { setSelectedAssignment(null); setGradingError(null); setView("picker"); };
  const handleReset            = ()  => { setGradingResult(null); setGradingError(null); setView("picker"); };

  /* ── Grading ── */
  const handleSubmitSubmission = async (content) => {
    setView("grading");
    setGradingError(null);
    try {
      const result = await submitGradingRequest(selectedAssignment.assignment_id, content);
      // Record submission in localStorage for history/marks on card
      recordSubmission(user.email, selectedAssignment.assignment_id, result);
      setGradingResult(result);
      setView("result");
    } catch (err) {
      setGradingError(err.message || "Grading engine timed out. Ensure backend and Ollama are running.");
      setView("detail");
    }
  };

  if (!user) return <LoginScreen onLogin={handleLogin} />;

  const isInstructor = role === "instructor";

  return (
    <div
      className="flex flex-col min-h-screen"
      style={{ background: "var(--c-bg)", color: "var(--c-text)", fontFamily: "'Inter', sans-serif" }}
    >
      {/* Top accent bar */}
      <div className="h-[3px] accent-bar w-full z-50 relative" />

      {/* ── Header ── */}
      <header className="glass-panel sticky top-0 z-40 border-b" style={{ borderColor: "var(--c-border)" }}>
        <div className="max-w-7xl mx-auto px-5 py-3">
          <div className="flex items-center justify-between gap-3">

            {/* Logo */}
            <div className="flex items-center gap-3 cursor-pointer select-none" onClick={handleReset}>
              <div className="p-2 rounded-xl border" style={{
                background: "var(--c-card-hover)",
                borderColor: "var(--c-border-h)",
                color: "var(--c-accent)",
              }}>
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-lg tracking-tight" style={{ color: "var(--c-text)" }}>
                    AxiomCheck <span style={{ color: "var(--c-accent)" }}>LMS</span>
                  </span>
                  <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold rounded tracking-widest"
                    style={{ background: "var(--c-amber-bg)", color: "var(--c-amber)", border: "1px solid rgba(245,158,11,0.25)" }}>
                    GEMMA
                  </span>
                </div>
                <p className="text-[9px] uppercase tracking-widest font-mono mt-0.5" style={{ color: "var(--c-text-3)" }}>
                  NUTECH Compliance Platform
                </p>
              </div>
            </div>

            {/* Right side: clock + theme switcher + profile */}
            <div className="flex items-center gap-3">
              <LiveClock />
              <ThemeSwitcher current={theme} onChange={setTheme} />
              <ProfileChip
                user={user} role={role}
                profileImage={profileImage}
                onImageChange={setProfileImage}
                onLogout={handleLogout}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Grading error banner */}
      {gradingError && role === "student" && (
        <div className="max-w-5xl mx-auto mt-5 px-4 w-full animate-fade-in">
          <div className="p-4 rounded-xl flex items-start gap-3 border"
            style={{ background: "rgba(239,68,68,0.06)", borderColor: "rgba(239,68,68,0.25)" }}>
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "var(--c-danger)" }} />
            <div className="flex-1">
              <p className="text-xs font-bold" style={{ color: "var(--c-danger)" }}>Grading System Error</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--c-text-2)" }}>{gradingError}</p>
            </div>
            <button
              onClick={() => setGradingError(null)}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-colors"
              style={{ color: "var(--c-text-2)", background: "var(--c-surface)", borderColor: "var(--c-border)" }}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* ── Main content ── */}
      <main className="flex-1 pb-14 pt-5">
        {isInstructor ? (
          <InstructorDashboard />
        ) : (
          <>
            {view === "picker"  && <AssignmentPicker onSelectAssignment={handleSelectAssignment} user={user} />}
            {view === "detail"  && (
              <SubmissionPanel assignment={selectedAssignment} onBack={handleBackToPicker} onSubmit={handleSubmitSubmission} />
            )}
            {view === "grading" && <GradingLoader />}
            {view === "result"  && <ResultDashboard result={gradingResult} onReset={handleReset} />}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="py-4 mt-auto border-t" style={{ borderColor: "var(--c-border)" }}>
        <div className="max-w-7xl mx-auto px-5 flex flex-col md:flex-row items-center justify-between gap-2 text-[11px] font-mono"
          style={{ color: "var(--c-text-3)" }}>
          <span>&copy; 2026 AxiomCheck LMS &mdash; Powered by Google Gemma</span>
          <div className="flex items-center gap-3">
            <span>TRACK: Future of Education</span>
            <span style={{ color: "var(--c-border)" }}>|</span>
            <span>NUTECH Islamabad</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
