"use client";
/* eslint-disable */
/**
 * AI Workshop Registration - Frontend
 * File: frontend/src/landing.jsx
 *
 * WHAT THIS FILE DOES:
 *   - Shows the homepage, workshop plans, and registration form
 *   - Sends form data + payment screenshot to the backend
 *   - Receives response and shows success/failure screen
 */

import { useState, useEffect, useRef } from "react";

// ── Backend URL ────────────────────────────────────────────────────────────────
// Development: http://localhost:5000
// Production:  replace with your Render URL e.g. https://ai-workshop.onrender.com
const BACKEND_URL = "http://localhost:5000";

// ── Particle Canvas Background ─────────────────────────────────────────────────
function ParticleField() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx    = canvas.getContext("2d");
    let W = (canvas.width  = globalThis.innerWidth);
    let H = (canvas.height = globalThis.innerHeight);

    const particles = Array.from({ length: 90 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.5 + 0.3,
      dx: (Math.random() - 0.5) * 0.4,
      dy: (Math.random() - 0.5) * 0.4,
      hue: Math.random() > 0.5 ? 200 : 270,
    }));
    let raf;

    function drawLines() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const d = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(100,160,255,${0.15 * (1 - d / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      particles.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue},100%,70%,0.7)`;
        ctx.fill();
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0 || p.x > W) p.dx *= -1;
        if (p.y < 0 || p.y > H) p.dy *= -1;
      });
      drawLines();
      raf = requestAnimationFrame(draw);
    }
    draw();

    const resize = () => {
      W = canvas.width  = globalThis.innerWidth;
      H = canvas.height = globalThis.innerHeight;
    };
    globalThis.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); globalThis.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
}

// ── Badge ──────────────────────────────────────────────────────────────────────
function Badge({ children }) {
  return (
    <span style={{
      display: "inline-block", padding: "4px 14px", borderRadius: 99,
      border: "1px solid #3b82f6", background: "rgba(59,130,246,0.12)",
      color: "#93c5fd", fontSize: 12, fontFamily: "'Orbitron',monospace",
      letterSpacing: 2, textTransform: "uppercase", marginBottom: 20,
    }}>
      {children}
    </span>
  );
}

// ── Neon Button (SonarQube S3776 fix: split into sub-components) ───────────────
function NeonBtnPrimary({ children, onClick, full, disabled, hov, onEnter, onLeave }) {
  return (
    <button onClick={disabled ? undefined : onClick} onMouseEnter={onEnter} onMouseLeave={onLeave}
      style={{
        cursor: disabled ? "not-allowed" : "pointer", border: "none", borderRadius: 8,
        fontFamily: "'Orbitron',monospace", fontWeight: 700, fontSize: 14,
        letterSpacing: 1.5, textTransform: "uppercase",
        padding: full ? "16px 0" : "14px 36px", width: full ? "100%" : "auto",
        transition: "all .25s", opacity: disabled ? 0.6 : 1,
        background: hov && !disabled ? "linear-gradient(135deg,#2563eb,#7c3aed)" : "linear-gradient(135deg,#3b82f6,#8b5cf6)",
        color: "#fff",
        boxShadow: hov && !disabled ? "0 0 32px rgba(99,102,241,0.8)" : "0 0 18px rgba(99,102,241,0.4)",
        transform: hov && !disabled ? "translateY(-2px)" : "none",
      }}>
      {children}
    </button>
  );
}

function NeonBtnSecondary({ children, onClick, full, disabled, hov, onEnter, onLeave }) {
  return (
    <button onClick={disabled ? undefined : onClick} onMouseEnter={onEnter} onMouseLeave={onLeave}
      style={{
        cursor: disabled ? "not-allowed" : "pointer", border: "1px solid #8b5cf6", borderRadius: 8,
        fontFamily: "'Orbitron',monospace", fontWeight: 700, fontSize: 14,
        letterSpacing: 1.5, textTransform: "uppercase",
        padding: full ? "16px 0" : "14px 36px", width: full ? "100%" : "auto",
        transition: "all .25s", opacity: disabled ? 0.6 : 1,
        background: hov && !disabled ? "rgba(139,92,246,0.2)" : "transparent",
        color: "#c4b5fd",
        boxShadow: hov && !disabled ? "0 0 18px rgba(139,92,246,0.5)" : "none",
      }}>
      {children}
    </button>
  );
}

function NeonBtn({ children, onClick, full, secondary, disabled }) {
  const [hov, setHov] = useState(false);
  const shared = { onClick, full, disabled, hov, onEnter: () => setHov(true), onLeave: () => setHov(false) };
  if (secondary) return <NeonBtnSecondary {...shared}>{children}</NeonBtnSecondary>;
  return <NeonBtnPrimary {...shared}>{children}</NeonBtnPrimary>;
}

// ── Section Title ──────────────────────────────────────────────────────────────
function SectionTitle({ label, title, sub }) {
  return (
    <div style={{ textAlign: "center", marginBottom: 52 }}>
      <Badge>{label}</Badge>
      <h2 style={{
        margin: "0 0 14px", fontSize: "clamp(26px,4vw,42px)",
        fontFamily: "'Orbitron',monospace", fontWeight: 800,
        background: "linear-gradient(90deg,#60a5fa,#c084fc)",
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
      }}>
        {title}
      </h2>
      {sub && <p style={{ color: "#94a3b8", fontSize: 16, maxWidth: 540, margin: "0 auto" }}>{sub}</p>}
    </div>
  );
}

// ── Static Data (S6479 fix: stable id fields, not array index) ─────────────────
const plans = [
  {
    id: "starter", name: "One Day Workshop", price: "₹99", tag: "Starter", color: "#3b82f6",
    features: ["Full-day AI session", "ChatGPT basics", "Prompt engineering intro", "Certificate of participation", "Resource kit"],
  },
  {
    id: "pro", name: "Three Day Workshop", price: "₹399", tag: "Pro", color: "#8b5cf6", best: true,
    features: ["3-day deep-dive training", "AI Tools mastery", "Real project building", "AI website creation", "Career guidance session", "Certificate + LinkedIn badge"],
  },
];

const features = [
  { id: "f1", icon: "🧠", title: "Live AI Training",   desc: "Real-time sessions with industry mentors covering the latest AI tools." },
  { id: "f2", icon: "🛠️", title: "Real Projects",       desc: "Build actual AI-powered applications you can add to your portfolio." },
  { id: "f3", icon: "🏆", title: "Certificates",        desc: "Industry-recognized certificates to boost your resume and LinkedIn." },
  { id: "f4", icon: "✍️", title: "Prompt Engineering",  desc: "Master the art of talking to AI — the most in-demand skill of 2026." },
  { id: "f5", icon: "🌐", title: "AI Website Building", desc: "Create full websites using AI tools without writing a single line manually." },
  { id: "f6", icon: "🚀", title: "Career Support",      desc: "Internship leads, project showcases, and networking with tech companies." },
];

const stats = [
  { id: "s1", n: "500+", l: "Students Trained" },
  { id: "s2", n: "10+",  l: "AI Tools Covered" },
  { id: "s3", n: "100%", l: "Certificate Guaranteed" },
];

// ── Shared Styles ──────────────────────────────────────────────────────────────
const inputBase = {
  width: "100%", padding: "12px 16px", borderRadius: 8,
  background: "rgba(255,255,255,0.05)", color: "#e2e8f0",
  fontSize: 15, outline: "none", marginBottom: 4, boxSizing: "border-box",
};
const labelSt = { display: "block", color: "#94a3b8", fontSize: 14, marginBottom: 6, textAlign: "left" };
const errSt   = { color: "#f87171", fontSize: 12, marginBottom: 12, display: "block", textAlign: "left" };

// ── Feature Card (S6848 fix: article + aria-label) ─────────────────────────────
function FeatureCard({ icon, title, desc }) {
  const [hov, setHov] = useState(false);
  return (
    <article aria-label={title}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        background: "rgba(15,23,42,0.6)", backdropFilter: "blur(12px)",
        border: `1px solid ${hov ? "rgba(99,102,241,0.6)" : "rgba(99,102,241,0.2)"}`,
        borderRadius: 16, padding: "28px 24px",
        transition: "transform .25s, border-color .25s, box-shadow .25s",
        transform: hov ? "translateY(-6px)" : "none",
        boxShadow: hov ? "0 16px 48px rgba(99,102,241,0.15)" : "none",
      }}>
      <div style={{ fontSize: 36, marginBottom: 14 }}>{icon}</div>
      <h3 style={{ fontFamily: "'Orbitron',monospace", fontSize: 15, fontWeight: 700, color: "#e2e8f0", marginBottom: 10 }}>
        {title}
      </h3>
      <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.7 }}>{desc}</p>
    </article>
  );
}

// ── Registration Form ──────────────────────────────────────────────────────────
// HOW IT WORKS:
//   1. User fills name, phone, email, plan
//   2. User uploads payment screenshot (optional)
//   3. On submit → FormData sent to backend POST /api/register
//   4. Backend saves to Supabase → returns success
//   5. UI shows success screen
function RegistrationForm() {
  const [form, setForm]           = useState({ fullName: "", phone: "", email: "", workshopType: "" });
  const [file, setFile]           = useState(null);
  const [fileLabel, setFileLabel] = useState("No file chosen");
  const [errors, setErrors]       = useState({});
  const [loading, setLoading]     = useState(false);
  const [step, setStep]           = useState("form"); // "form" | "success" | "failed"
  const [serverErr, setServerErr] = useState("");

  const handle = (e) => {
    setForm(prev   => ({ ...prev,  [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev,  [e.target.name]: "" }));
  };

  const handleFile = (e) => {
    const f = e.target.files[0];
    setFile(f || null);
    setFileLabel(f ? f.name : "No file chosen");
  };

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = "Name is required";
    if (!form.phone.trim())    errs.phone    = "Phone is required";
    else if (!/^\+?\d{7,15}$/.test(form.phone.replace(/\s/g, "")))
      errs.phone = "Enter a valid phone number";
    if (!form.email.trim())    errs.email    = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = "Enter a valid email";
    if (!form.workshopType)    errs.workshopType = "Please select a workshop plan";
    return errs;
  };

  const handleSubmit = async () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    setServerErr("");

    // Build FormData — supports file upload
    const fd = new FormData();
    fd.append("full_name",     form.fullName);
    fd.append("phone",         form.phone);
    fd.append("email",         form.email);
    fd.append("workshop_type", form.workshopType);
    if (file) fd.append("payment_screenshot", file);

    try {
      // POST to backend
      const res  = await fetch(`${BACKEND_URL}/api/register`, { method: "POST", body: fd });
      const data = await res.json();

      if (res.ok) {
        setStep("success");
      } else {
        setServerErr(data.error || "Something went wrong. Try again.");
        setStep("failed");
      }
    } catch {
      setServerErr("Cannot reach the server. Make sure backend is running.");
      setStep("failed");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setForm({ fullName: "", phone: "", email: "", workshopType: "" });
    setFile(null); setFileLabel("No file chosen");
    setErrors({}); setServerErr(""); setStep("form");
  };

  const fields = [
    { name: "fullName", type: "text",  label: "Full Name", placeholder: "Your full name" },
    { name: "phone",    type: "tel",   label: "Phone",     placeholder: "+91 XXXXXXXXXX" },
    { name: "email",    type: "email", label: "Email",     placeholder: "your@email.com" },
  ];

  return (
    <section id="register" style={{ position: "relative", zIndex: 1, padding: "100px 20px" }}>
      <div style={{
        maxWidth: 500, margin: "0 auto", background: "rgba(15,23,42,0.6)",
        backdropFilter: "blur(16px)", border: "1px solid rgba(99,102,241,0.2)",
        borderRadius: 24, padding: 40,
      }}>
        <SectionTitle label="Join Us" title="Register Now" sub="Fill details & upload payment screenshot." />

        {/* SUCCESS */}
        {step === "success" && (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
            <h3 style={{
              fontFamily: "'Orbitron',monospace", fontSize: 18,
              background: "linear-gradient(90deg,#60a5fa,#c084fc)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 12,
            }}>
              Registration Successful!
            </h3>
            <p style={{ color: "#94a3b8", fontSize: 14, marginBottom: 8 }}>
              Thank you, <strong style={{ color: "#e2e8f0" }}>{form.fullName}</strong>!
            </p>
            <p style={{ color: "#64748b", fontSize: 13, marginBottom: 24 }}>
              We'll reach out to <span style={{ color: "#60a5fa" }}>{form.email}</span> shortly.
            </p>
            <NeonBtn secondary onClick={reset}>Register Another</NeonBtn>
          </div>
        )}

        {/* FAILED */}
        {step === "failed" && (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>❌</div>
            <h3 style={{ fontFamily: "'Orbitron',monospace", fontSize: 16, color: "#f87171", marginBottom: 12 }}>
              Submission Failed
            </h3>
            <p style={{ color: "#94a3b8", fontSize: 14, marginBottom: 24 }}>{serverErr}</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <NeonBtn onClick={() => setStep("form")}>Try Again</NeonBtn>
              <NeonBtn secondary onClick={reset}>Reset Form</NeonBtn>
            </div>
          </div>
        )}

        {/* FORM */}
        {step === "form" && (
          <div>
            {fields.map(({ name, type, label, placeholder }) => (
              <div key={name}>
                <label htmlFor={name} style={labelSt}>{label} *</label>
                <input
                  id={name} name={name} value={form[name]} onChange={handle}
                  type={type} placeholder={placeholder}
                  style={{ ...inputBase, border: `1px solid ${errors[name] ? "#f87171" : "rgba(99,102,241,0.2)"}` }}
                />
                {errors[name] && <span style={errSt}>{errors[name]}</span>}
              </div>
            ))}

            <div>
              <label htmlFor="workshopType" style={labelSt}>Workshop Type *</label>
              <select
                id="workshopType" name="workshopType"
                value={form.workshopType} onChange={handle}
                style={{ ...inputBase, border: `1px solid ${errors.workshopType ? "#f87171" : "rgba(99,102,241,0.2)"}` }}
              >
                <option value="">Select a plan</option>
                <option value="One Day Workshop - ₹99">One Day Workshop - ₹99</option>
                <option value="Three Day Workshop - ₹399">Three Day Workshop - ₹399</option>
              </select>
              {errors.workshopType && <span style={errSt}>{errors.workshopType}</span>}
            </div>

            {/* Price preview */}
            {form.workshopType && (
              <div style={{
                margin: "16px 0", padding: "12px 16px", borderRadius: 10,
                background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)",
                display: "flex", justifyContent: "space-between", alignItems: "center",
              }}>
                <span style={{ color: "#94a3b8", fontSize: 13 }}>Amount to pay:</span>
                <span style={{ fontFamily: "'Orbitron',monospace", fontSize: 20, fontWeight: 900, color: "#60a5fa" }}>
                  {form.workshopType.includes("99") ? "₹99" : "₹399"}
                </span>
              </div>
            )}

            {/* Payment screenshot upload */}
            <div style={{ marginTop: 16, marginBottom: 24 }}>
              <label style={labelSt}>Payment Screenshot (Optional)</label>
              <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
                <span style={{
                  padding: "8px 18px", borderRadius: 8, fontSize: 13,
                  background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)",
                  color: "#93c5fd", fontFamily: "'Orbitron',monospace", letterSpacing: 1, whiteSpace: "nowrap",
                }}>
                  Choose File
                </span>
                <span style={{ color: "#64748b", fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {fileLabel}
                </span>
                <input type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
              </label>
            </div>

            {serverErr && <span style={{ ...errSt, marginBottom: 16 }}>{serverErr}</span>}

            <NeonBtn full onClick={handleSubmit} disabled={loading}>
              {loading ? "Submitting..." : "Submit Registration →"}
            </NeonBtn>
            <p style={{ color: "#475569", fontSize: 11, textAlign: "center", marginTop: 12 }}>
              🔒 Your data is safe · UPI/GPay payment accepted
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

// ── Admin Panel ────────────────────────────────────────────────────────────────
// Calls GET /api/admin/registrations with password header
function AdminPanel() {
  const [open, setOpen] = useState(false);
  const [pass, setPass] = useState("");
  const [auth, setAuth] = useState(false);
  const [rows, setRows] = useState([]);
  const [err,  setErr]  = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (!pass.trim()) { setErr("Enter password."); return; }
    setLoading(true);
    try {
      const res  = await fetch(`${BACKEND_URL}/api/admin/registrations`, {
        headers: { Authorization: `Bearer ${pass}` },
      });
      const data = await res.json();
      if (res.ok) {
        setAuth(true); setErr("");
        setRows(data.registrations || []);
      } else {
        setErr(data.error || "Wrong password.");
      }
    } catch {
      setErr("Cannot reach server.");
    } finally {
      setLoading(false);
    }
  };

  const download = () => {
    const csv = [
      "ID,Name,Phone,Email,Workshop,Screenshot,Date",
      ...rows.map((r) =>
        `"${r.id}","${r.full_name}","${r.phone}","${r.email}","${r.workshop_type}","${r.payment_screenshot || "-"}","${new Date(r.created_at).toLocaleDateString()}"`
      ),
    ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "registrations.csv";
    a.click();
  };

  const tableHeaders = [
    { id: "th-num", label: "#" }, { id: "th-name", label: "Name" },
    { id: "th-phone", label: "Phone" }, { id: "th-email", label: "Email" },
    { id: "th-ws", label: "Workshop" }, { id: "th-ss", label: "Screenshot" },
    { id: "th-date", label: "Date" },
  ];

  return (
    <section style={{ position: "relative", zIndex: 1, padding: "0 20px 100px" }}>
      <div style={{ maxWidth: 960, margin: "0 auto", textAlign: "center" }}>
        <Badge>Admin</Badge>
        <h2 style={{
          fontFamily: "'Orbitron',monospace", fontSize: 28,
          background: "linear-gradient(90deg,#f472b6,#c084fc)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 30,
        }}>
          Admin Panel
        </h2>

        {!open && <NeonBtn secondary onClick={() => setOpen(true)}>Open Admin Panel</NeonBtn>}

        {open && !auth && (
          <div style={{
            maxWidth: 360, margin: "0 auto", background: "rgba(15,23,42,0.8)",
            border: "1px solid rgba(244,114,182,0.3)", borderRadius: 16, padding: 32,
          }}>
            <p style={{ color: "#94a3b8", marginBottom: 16 }}>Enter admin password</p>
            <input
              type="password" value={pass}
              onChange={(e) => { setPass(e.target.value); setErr(""); }}
              onKeyDown={(e) => { if (e.key === "Enter") login(); }}
              placeholder="Password"
              style={{ ...inputBase, marginBottom: 8, border: "1px solid rgba(244,114,182,0.3)" }}
            />
            {err && <p style={{ color: "#f87171", fontSize: 13, marginBottom: 12 }}>{err}</p>}
            <NeonBtn full onClick={login} disabled={loading}>
              {loading ? "Checking..." : "Login"}
            </NeonBtn>
          </div>
        )}

        {auth && (
          <div style={{ textAlign: "left" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
              <p style={{ color: "#94a3b8" }}>{rows.length} registration{rows.length !== 1 ? "s" : ""}</p>
              <div style={{ display: "flex", gap: 12 }}>
                <NeonBtn secondary onClick={login}>↻ Refresh</NeonBtn>
                {rows.length > 0 && <NeonBtn secondary onClick={download}>⬇ CSV</NeonBtn>}
              </div>
            </div>

            {rows.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 20px", border: "1px dashed rgba(99,102,241,0.2)", borderRadius: 16 }}>
                <p style={{ color: "#64748b", fontSize: 14 }}>No registrations yet.</p>
              </div>
            ) : (
              <div style={{ overflowX: "auto", borderRadius: 12, border: "1px solid rgba(99,102,241,0.2)" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: "rgba(99,102,241,0.08)" }}>
                      {tableHeaders.map(({ id, label }) => (
                        <th key={id} style={{
                          padding: "12px 14px", color: "#60a5fa",
                          fontFamily: "'Orbitron',monospace", fontSize: 10,
                          textAlign: "left", letterSpacing: 1, whiteSpace: "nowrap",
                        }}>
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={`reg-${r.id}`} style={{
                        borderTop: "1px solid rgba(255,255,255,0.04)",
                        background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.015)",
                      }}>
                        <td style={{ padding: "10px 14px", color: "#475569" }}>{r.id}</td>
                        <td style={{ padding: "10px 14px", color: "#e2e8f0", fontWeight: 500 }}>{r.full_name}</td>
                        <td style={{ padding: "10px 14px", color: "#cbd5e1" }}>{r.phone}</td>
                        <td style={{ padding: "10px 14px", color: "#93c5fd" }}>{r.email}</td>
                        <td style={{ padding: "10px 14px", color: "#c4b5fd", fontSize: 12 }}>{r.workshop_type}</td>
                        <td style={{ padding: "10px 14px" }}>
                          {r.payment_screenshot
                            ? <a href={r.payment_screenshot} target="_blank" rel="noreferrer" style={{ color: "#34d399", fontSize: 12 }}>View</a>
                            : <span style={{ color: "#475569" }}>—</span>}
                        </td>
                        <td style={{ padding: "10px 14px", color: "#64748b" }}>
                          {new Date(r.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(globalThis.scrollY > 60);
    globalThis.addEventListener("scroll", onScroll);
    return () => globalThis.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div style={{ minHeight: "100vh", background: "#060b18", color: "#e2e8f0", fontFamily: "'Syne',sans-serif", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700;800;900&family=Syne:wght@400;500;600;700&display=swap');
        * { margin:0; padding:0; box-sizing:border-box; }
        html { scroll-behavior:smooth; }
        ::-webkit-scrollbar { width:6px; }
        ::-webkit-scrollbar-track { background:#060b18; }
        ::-webkit-scrollbar-thumb { background:linear-gradient(#3b82f6,#8b5cf6); border-radius:99px; }
        select option { background:#0f172a; color:#e2e8f0; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
        @keyframes glow { 0%,100%{text-shadow:0 0 20px rgba(96,165,250,.6)} 50%{text-shadow:0 0 40px rgba(192,132,252,.8)} }
        .fade-up { animation: fadeUp .8s ease forwards; }
        .hero-title { animation: glow 3s ease-in-out infinite; }
      `}</style>

      <ParticleField />

      {/* NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        padding: "16px 40px", display: "flex", alignItems: "center", justifyContent: "space-between",
        background: scrolled ? "rgba(6,11,24,0.85)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(99,102,241,0.2)" : "none",
        transition: "all .3s",
      }}>
        <span style={{ fontFamily: "'Orbitron',monospace", fontWeight: 900, fontSize: 18, background: "linear-gradient(90deg,#60a5fa,#c084fc)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          AI Workshop 2026
        </span>
        <div style={{ display: "flex", gap: 32 }}>
          {[["Features","features"],["Plans","plans"],["Register","register"]].map(([label, id]) => (
            <button key={label} onClick={() => scrollTo(id)}
              style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: 14, fontFamily: "'Orbitron',monospace", letterSpacing: 1, padding: 0 }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "#60a5fa"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "#94a3b8"; }}>
              {label}
            </button>
          ))}
        </div>
      </nav>

      {/* HERO */}
      <section style={{ position: "relative", zIndex: 1, minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "120px 20px 60px" }}>
        <div style={{ position: "absolute", top: "30%", left: "50%", transform: "translate(-50%,-50%)", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle,rgba(99,102,241,0.15) 0%,transparent 70%)", pointerEvents: "none" }} />
        <div className="fade-up"><Badge>🚀 Limited Seats · 2026 Cohort</Badge></div>
        <h1 className="hero-title fade-up" style={{ fontFamily: "'Orbitron',monospace", fontWeight: 900, fontSize: "clamp(40px,8vw,96px)", lineHeight: 1.1, marginBottom: 24, background: "linear-gradient(135deg,#60a5fa 0%,#c084fc 50%,#f472b6 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          AI Workshop<br />2026
        </h1>
        <p className="fade-up" style={{ fontSize: "clamp(16px,2.5vw,22px)", color: "#94a3b8", maxWidth: 600, marginBottom: 44 }}>
          Learn AI Tools, ChatGPT &amp; Prompt Engineering.<br />
          <span style={{ color: "#60a5fa" }}>Built for students. Designed for the future.</span>
        </p>
        <div className="fade-up" style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
          <NeonBtn onClick={() => scrollTo("register")}>Register Now →</NeonBtn>
          <NeonBtn secondary onClick={() => scrollTo("plans")}>View Plans</NeonBtn>
        </div>
        <div style={{ marginTop: 80, display: "flex", gap: 48, flexWrap: "wrap", justifyContent: "center" }}>
          {stats.map(({ id, n, l }) => (
            <div key={id} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 28, fontWeight: 900, background: "linear-gradient(90deg,#60a5fa,#c084fc)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{n}</div>
              <div style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={{ position: "relative", zIndex: 1, padding: "100px 20px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <SectionTitle label="What You'll Learn" title="Workshop Features" sub="Everything you need to break into the AI industry — packed into 1 or 3 days." />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 24 }}>
            {features.map((f) => <FeatureCard key={f.id} icon={f.icon} title={f.title} desc={f.desc} />)}
          </div>
        </div>
      </section>

      {/* PLANS */}
      <section id="plans" style={{ position: "relative", zIndex: 1, padding: "100px 20px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <SectionTitle label="Pricing" title="Workshop Plans" sub="Choose the plan that fits your schedule. Both include live training and certificates." />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 28 }}>
            {plans.map((p) => (
              <div key={p.id} style={{ position: "relative", background: "rgba(15,23,42,0.7)", backdropFilter: "blur(16px)", border: `1px solid ${p.best ? p.color : "rgba(99,102,241,0.2)"}`, borderRadius: 20, padding: "36px 32px", boxShadow: p.best ? "0 0 40px rgba(139,92,246,0.25)" : "none" }}>
                {p.best && (
                  <div style={{ position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)", background: "linear-gradient(90deg,#7c3aed,#c026d3)", borderRadius: 99, padding: "4px 20px", fontSize: 11, fontFamily: "'Orbitron',monospace", letterSpacing: 1.5, color: "#fff", whiteSpace: "nowrap" }}>★ MOST POPULAR</div>
                )}
                <div style={{ fontSize: 12, fontFamily: "'Orbitron',monospace", color: p.color, letterSpacing: 2, marginBottom: 10 }}>{p.tag}</div>
                <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: "#e2e8f0" }}>{p.name}</h3>
                <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 52, fontWeight: 900, color: p.color, marginBottom: 28, lineHeight: 1 }}>{p.price}</div>
                <ul style={{ listStyle: "none", marginBottom: 32 }}>
                  {p.features.map((feat, idx) => (
                    <li key={`${p.id}-${idx}`} style={{ display: "flex", gap: 10, alignItems: "flex-start", color: "#94a3b8", fontSize: 14, marginBottom: 12 }}>
                      <span style={{ color: p.color, flexShrink: 0 }}>✓</span>{feat}
                    </li>
                  ))}
                </ul>
                <NeonBtn full secondary={!p.best} onClick={() => scrollTo("register")}>Choose {p.tag}</NeonBtn>
              </div>
            ))}
          </div>
        </div>
      </section>

      <RegistrationForm />
      <AdminPanel />

      <footer style={{ position: "relative", zIndex: 1, textAlign: "center", padding: "40px 20px", borderTop: "1px solid rgba(99,102,241,0.15)" }}>
        <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 16, fontWeight: 900, background: "linear-gradient(90deg,#60a5fa,#c084fc)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 12 }}>
          AI Workshop 2026
        </div>
        <p style={{ color: "#334155", fontSize: 13 }}>Built with React · Node.js · Supabase · Deployed on Vercel &amp; Render</p>
      </footer>
    </div>
  );
}