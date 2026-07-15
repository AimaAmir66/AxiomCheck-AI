import React, { useState } from "react";
import { GraduationCap, ShieldAlert, Mail, Lock, User, ArrowRight, UserCheck, Briefcase } from "lucide-react";
import { getUserRole, registerUser } from "../utils/storage";

export default function LoginScreen({ onLogin }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [role,     setRole]     = useState("student");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [name,     setName]     = useState("");
  const [error,    setError]    = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) { setError("Please fill in all fields."); return; }
    if (isSignUp && !name.trim())          { setError("Please provide your full name."); return; }

    const normalizedEmail = email.trim().toLowerCase();

    // ── Email-role uniqueness check ──────────────────────────
    const existingRole = getUserRole(normalizedEmail);

    if (existingRole && existingRole !== role) {
      setError(
        `This email is already registered as ${existingRole === "instructor" ? "an Instructor" : "a Student"}. ` +
        `Please select "${existingRole === "instructor" ? "Instructor" : "Student"}" or use a different email.`
      );
      return;
    }

    // Register / update the user role in localStorage
    registerUser(normalizedEmail, role);

    const displayName = isSignUp ? name.trim() : (existingRole ? email.split("@")[0] : email.split("@")[0]);
    onLogin({ name: displayName, email: normalizedEmail }, role);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden px-4 py-12"
      style={{ background: "radial-gradient(ellipse at 30% 30%, rgba(109,40,217,0.12) 0%, transparent 60%), radial-gradient(ellipse at 75% 75%, rgba(245,158,11,0.07) 0%, transparent 60%), var(--c-bg)" }}
    >
      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.02]"
        style={{ backgroundImage: "linear-gradient(var(--c-accent) 1px, transparent 1px), linear-gradient(to right, var(--c-accent) 1px, transparent 1px)", backgroundSize: "48px 48px" }}
      />

      <div className="w-full max-w-md z-10 animate-fade-in">

        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 justify-center mb-4">
            <div className="p-3 rounded-2xl border shadow-lg"
              style={{ background: "var(--c-card-hover)", borderColor: "var(--c-border-h)", color: "var(--c-accent)" }}>
              <GraduationCap className="w-7 h-7" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="font-black text-2xl tracking-tight" style={{ color: "var(--c-text)" }}>
                  AxiomCheck <span style={{ color: "var(--c-accent)" }}>LMS</span>
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold rounded tracking-widest"
                  style={{ background: "var(--c-amber-bg)", color: "var(--c-amber)", border: "1px solid rgba(245,158,11,0.25)" }}>
                  GEMMA
                </span>
              </div>
              <p className="text-[10px] uppercase tracking-widest font-mono mt-0.5" style={{ color: "var(--c-text-3)" }}>
                Compliance &amp; Grading Suite
              </p>
            </div>
          </div>
        </div>

        {/* Card */}
        <div
          className="rounded-3xl overflow-hidden relative"
          style={{
            background: "var(--c-surface)",
            border: "1px solid var(--c-border)",
            boxShadow: "8px 8px 0 0 var(--c-accent-sh)",
          }}
        >
          {/* Top gradient rule */}
          <div className="h-[2px] accent-bar opacity-70" />

          <div className="p-7">
            <h2 className="text-2xl font-black text-center mb-1" style={{ color: "var(--c-text)" }}>
              {isSignUp ? "Create Account" : "Access Console"}
            </h2>
            <p className="text-xs text-center mb-6 font-mono" style={{ color: "var(--c-text-3)" }}>
              {isSignUp ? "Register to access your evaluation workspace" : "Sign in to your compliance portal"}
            </p>

            {/* Error */}
            {error && (
              <div className="mb-5 p-3.5 rounded-xl flex items-start gap-2.5 border animate-fade-in"
                style={{ background: "rgba(239,68,68,0.06)", borderColor: "rgba(239,68,68,0.25)", color: "var(--c-danger)" }}>
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="text-xs font-semibold">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Role selector */}
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest mb-2.5"
                  style={{ color: "var(--c-text-3)" }}>
                  Portal Access
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: "student",    Icon: UserCheck, title: "Student",    sub: "Submit & view scores" },
                    { id: "instructor", Icon: Briefcase, title: "Instructor", sub: "Configure rubrics" },
                  ].map(({ id, Icon, title, sub }) => {
                    const active = role === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setRole(id)}
                        className="py-3 px-3 rounded-xl border-2 font-bold text-xs transition-all flex flex-col items-center gap-1.5"
                        style={{
                          background: active ? "var(--c-card-hover)" : "var(--c-surface-2)",
                          borderColor: active ? "var(--c-accent)" : "var(--c-border)",
                          color: active ? "var(--c-accent)" : "var(--c-text-3)",
                          boxShadow: active ? "3px 3px 0 0 var(--c-accent-sh)" : "none",
                          transform: active ? "translate(-1px,-1px)" : "none",
                        }}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="font-bold">{title}</span>
                        <span className="text-[9px] opacity-60 font-mono">{sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inputs */}
              <div className="space-y-3">
                {isSignUp && (
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 w-4 h-4" style={{ color: "var(--c-text-3)" }} />
                    <input
                      type="text" value={name} onChange={(e) => setName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full pl-10 pr-4 py-3 rounded-xl text-sm font-medium outline-none transition-all"
                      style={{ background: "var(--c-surface-2)", border: "1px solid var(--c-border)", color: "var(--c-text)" }}
                      onFocus={(e) => { e.target.style.borderColor = "var(--c-accent)"; e.target.style.boxShadow = "0 0 0 2px var(--c-accent-sh)"; }}
                      onBlur={(e)  => { e.target.style.borderColor = "var(--c-border)"; e.target.style.boxShadow = "none"; }}
                    />
                  </div>
                )}
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4 h-4" style={{ color: "var(--c-text-3)" }} />
                  <input
                    type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm font-medium outline-none transition-all"
                    style={{ background: "var(--c-surface-2)", border: "1px solid var(--c-border)", color: "var(--c-text)" }}
                    onFocus={(e) => { e.target.style.borderColor = "var(--c-accent)"; e.target.style.boxShadow = "0 0 0 2px var(--c-accent-sh)"; }}
                    onBlur={(e)  => { e.target.style.borderColor = "var(--c-border)"; e.target.style.boxShadow = "none"; }}
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4" style={{ color: "var(--c-text-3)" }} />
                  <input
                    type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm font-medium outline-none transition-all"
                    style={{ background: "var(--c-surface-2)", border: "1px solid var(--c-border)", color: "var(--c-text)" }}
                    onFocus={(e) => { e.target.style.borderColor = "var(--c-accent)"; e.target.style.boxShadow = "0 0 0 2px var(--c-accent-sh)"; }}
                    onBlur={(e)  => { e.target.style.borderColor = "var(--c-border)"; e.target.style.boxShadow = "none"; }}
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl font-black text-sm transition-all flex items-center justify-center gap-2"
                style={{
                  background: "var(--c-accent)",
                  color: "#fff",
                  boxShadow: "0 4px 0 0 var(--c-accent-h)",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "var(--c-accent-h)"; e.currentTarget.style.boxShadow = "0 2px 0 0 var(--c-accent-h)"; e.currentTarget.style.transform = "translateY(2px)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "var(--c-accent)"; e.currentTarget.style.boxShadow = "0 4px 0 0 var(--c-accent-h)"; e.currentTarget.style.transform = "none"; }}
              >
                <span>{isSignUp ? "Create Profile" : "Open Console"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Toggle */}
            <div className="mt-6 text-center text-xs pt-5 border-t font-medium"
              style={{ color: "var(--c-text-3)", borderColor: "var(--c-border)" }}>
              {isSignUp ? (
                <span>
                  Already registered?{" "}
                  <button onClick={() => { setIsSignUp(false); setError(""); }}
                    className="font-bold underline" style={{ color: "var(--c-accent)" }}>
                    Sign In
                  </button>
                </span>
              ) : (
                <span>
                  New to AxiomCheck?{" "}
                  <button onClick={() => { setIsSignUp(true); setError(""); }}
                    className="font-bold underline" style={{ color: "var(--c-accent)" }}>
                    Create Account
                  </button>
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="text-center text-[10px] font-mono mt-4" style={{ color: "var(--c-text-3)" }}>
          One email = one role &mdash; log out to switch portal access
        </p>
      </div>
    </div>
  );
}
