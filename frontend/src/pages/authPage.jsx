import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate }
  from "react-router-dom";

import {
  loginUser,
  registerUser,
} from "../services/authApi.js";

import { useAuth }
  from "../context/AuthContext";

const ease = [0.22, 1, 0.36, 1];

function FloatingOrb({ cx, cy, r, color, delay = 0, dur = 8 }) {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        left: cx,
        top: cy,
        width: r * 2,
        height: r * 2,
        background: color,
        filter: "blur(60px)",
        transform: "translate(-50%, -50%)",
      }}
      animate={{ y: [0, -28, 0], x: [0, 12, 0], scale: [1, 1.08, 1] }}
      transition={{ repeat: Infinity, duration: dur, delay, ease: "easeInOut" }}
    />
  );
}

function SocialBtn({ icon, label, onClick }) {
  return (
    <motion.button
      whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.12)" }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className="flex items-center justify-center gap-3 w-full py-3 px-4 rounded-xl border border-white/10 bg-white/5 text-white/80 text-sm font-medium tracking-wide transition-colors"
    >
      {icon}
      <span>{label}</span>
    </motion.button>
  );
}

function InputField({ label,
  type,
  placeholder,
  value,
  onChange,
  icon,
  name }) {
  const [focused, setFocused] = useState(false);
  return (
    <div className="relative">
      <label className="block text-xs font-semibold tracking-widest text-amber-300/70 uppercase mb-2">
        {label}
      </label>
      <motion.div
        animate={{
          boxShadow: focused
            ? "0 0 0 2px rgba(251,191,36,0.5)"
            : "0 0 0 1px rgba(255,255,255,0.08)",
        }}
        transition={{ duration: 0.2 }}
        className="relative rounded-xl overflow-hidden"
      >
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30">
          {icon}
        </div>
        <input
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={() =>
            setFocused(true)
          }
          onBlur={() =>
            setFocused(false)
          }
          className="w-full bg-white/5 text-white placeholder-white/25 pl-11 pr-4 py-3.5 text-sm outline-none rounded-xl"
        />
      </motion.div>
    </div>
  );
}

const featureItems = [
  { emoji: "✦", title: "Design at the speed of thought", sub: "AI-powered tools that feel like second nature." },
  { emoji: "◈", title: "Collaborate without limits", sub: "Real-time multiplayer editing across every device." },
  { emoji: "⬡", title: "Ship to any surface", sub: "One-click export to web, print, social, and beyond." },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPass, setShowPass] =
    useState(false);

  const [tab, setTab] =
    useState("login");

  const [formData, setFormData] =
    useState({
      name: "",
      email: "",
      password: "",
    });

  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;600&family=DM+Sans:wght@300;400;500;600&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]:
        e.target.value,
    }));
  };

  const handleSubmit =
    async (e) => {
      e.preventDefault();

      try {
        let res;

        // LOGIN
        if (tab === "login") {
          res = await loginUser({
            email:
              formData.email,
            password:
              formData.password,
          });
        }

        // SIGNUP
        else {
          res =
            await registerUser(
              formData
            );
        }

        console.log(
          "Backend Response:",
          res.data
        );

        // save login in context
        login({
          token: res.data.token,
          user: res.data.user,
        });

        alert(
          tab === "login"
            ? "Login Successful"
            : "Account Created"
        );

        navigate("/dashboard");
      } catch (error) {
        console.error(error);

        alert(
          error?.response?.data
            ?.message ||
          "Authentication failed"
        );
      }
    };
  return (
    <div
      className="flex h-screen w-full overflow-hidden"
      style={{ fontFamily: "'DM Sans', sans-serif", background: "#0a0a0f" }}
    >
      {/* ── LEFT PANEL ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2 }}
        className="hidden lg:flex flex-col justify-between relative w-[52%] overflow-hidden px-16 py-14"
        style={{ background: "linear-gradient(135deg,#0d0d18 0%,#12101e 100%)" }}
      >
        {/* Orbs */}
        <FloatingOrb cx="30%" cy="20%" r={200} color="rgba(99,72,200,0.18)" delay={0} dur={10} />
        <FloatingOrb cx="70%" cy="55%" r={240} color="rgba(180,130,50,0.12)" delay={3} dur={12} />
        <FloatingOrb cx="20%" cy="75%" r={160} color="rgba(60,50,140,0.15)" delay={1.5} dur={9} />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8, ease }}
          className="relative z-10 flex items-center gap-3"
        >
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#c9a227,#f0d070)" }}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M3 15L9 3L15 15" stroke="#1a1200" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M5.5 11h7" stroke="#1a1200" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>
          <span className="text-white font-semibold text-lg tracking-tight">Forma</span>
        </motion.div>

        {/* Hero text */}
        <div className="relative z-10">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.9, ease }}
            className="text-amber-300/60 text-xs tracking-[0.3em] uppercase mb-6"
          >
            The design platform
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 1, ease }}
            className="text-white/90 leading-[1.1] mb-10"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: "clamp(2.6rem, 4vw, 4rem)",
              fontWeight: 300,
              letterSpacing: "-0.02em",
            }}
          >
            Where great<br />
            <em style={{ fontStyle: "italic", color: "#f0d070" }}>design</em> lives.
          </motion.h1>

          {/* Feature list */}
          <div className="flex flex-col gap-7">
            {featureItems.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.85 + i * 0.15, duration: 0.7, ease }}
                className="flex items-start gap-4"
              >
                <span className="text-amber-400/80 text-xl mt-0.5 w-6 flex-shrink-0">{item.emoji}</span>
                <div>
                  <p className="text-white/85 text-sm font-medium leading-snug">{item.title}</p>
                  <p className="text-white/35 text-xs mt-0.5 leading-relaxed">{item.sub}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom testimonial */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          className="relative z-10 border-t border-white/8 pt-8"
        >
          <p className="text-white/40 text-xs italic leading-relaxed">
            "Forma replaced every other design tool in our stack.<br />Nothing else comes close."
          </p>
          <div className="flex items-center gap-3 mt-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-amber-400 flex items-center justify-center text-xs font-bold text-white">
              SK
            </div>
            <div>
              <p className="text-white/60 text-xs font-medium">Sara Kim</p>
              <p className="text-white/30 text-[11px]">Head of Design, Vercel</p>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* ── RIGHT PANEL ── */}
      <div className="flex-1 flex items-center justify-center relative overflow-hidden px-6">
        {/* Subtle right-side bg */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(160deg,#0f0f1a 0%,#0a0a0f 100%)" }} />
        <FloatingOrb cx="80%" cy="30%" r={180} color="rgba(120,90,220,0.10)" delay={2} dur={11} />
        <FloatingOrb cx="20%" cy="70%" r={140} color="rgba(180,140,40,0.08)" delay={5} dur={13} />

        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.9, ease }}
          className="relative z-10 w-full max-w-md"
        >
          {/* Glass card */}
          <div
            className="rounded-2xl p-8 md:p-10"
            style={{
              background: "rgba(255,255,255,0.035)",
              border: "1px solid rgba(255,255,255,0.09)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              boxShadow: "0 32px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)",
            }}
          >
            {/* Mobile logo */}
            <div className="flex lg:hidden items-center gap-2 mb-8">
              <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: "linear-gradient(135deg,#c9a227,#f0d070)" }}>
                <svg width="13" height="13" viewBox="0 0 18 18" fill="none">
                  <path d="M3 15L9 3L15 15" stroke="#1a1200" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M5.5 11h7" stroke="#1a1200" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </div>
              <span className="text-white font-semibold text-base">Forma</span>
            </div>

            {/* Tab toggle */}
            <div className="flex rounded-xl p-1 mb-8" style={{ background: "rgba(255,255,255,0.05)" }}>
              {["login", "signup"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className="flex-1 relative py-2 text-sm font-medium rounded-lg transition-colors"
                  style={{ color: tab === t ? "#fff" : "rgba(255,255,255,0.35)" }}
                >
                  {tab === t && (
                    <motion.div
                      layoutId="tab-bg"
                      className="absolute inset-0 rounded-lg"
                      style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.12)" }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 capitalize">{t === "login" ? "Sign in" : "Create account"}</span>
                </button>
              ))}
            </div>

            {/* Heading */}
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="mb-7"
              >
                <h2
                  className="text-white mb-1.5"
                  style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.9rem", fontWeight: 400, lineHeight: 1.2 }}
                >
                  {tab === "login" ? "Welcome back." : "Start creating."}
                </h2>
                <p className="text-white/35 text-sm">
                  {tab === "login"
                    ? "Sign in to continue to your workspace."
                    : "Join thousands of designers worldwide."}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Social buttons */}
            <div className="grid grid-cols-2 gap-3 mb-7">
              <SocialBtn
                label="Google"
                icon={
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                }
              />
              <SocialBtn
                label="GitHub"
                icon={
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" className="text-white/70">
                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                }
              />
            </div>

            {/* Divider */}
            <div className="flex items-center gap-4 mb-7">
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
              <span className="text-white/25 text-xs tracking-widest uppercase">or</span>
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
            </div>

            {/* Form fields */}
            <div className="flex flex-col gap-4 mb-6">
              <AnimatePresence>
                {tab === "signup" && (
                  <motion.div
                    key="name-field"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <InputField
                      label="Full name"
                      type="text"
                      placeholder="Ada Lovelace"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      icon={
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        >
                          <circle
                            cx="12"
                            cy="8"
                            r="4"
                          />
                          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                        </svg>
                      }
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <InputField
                label="Email"
                type="email"
                placeholder="you@company.com"
                name="email"
                value={formData.email}
                onChange={handleChange}
                icon={
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <rect
                      x="2"
                      y="4"
                      width="20"
                      height="16"
                      rx="3"
                    />
                    <path d="m2 7 10 7 10-7" />
                  </svg>
                }
              />

              <div className="relative">
                <InputField
                  label="Password"
                  type={
                    showPass
                      ? "text"
                      : "password"
                  }
                  placeholder="••••••••••"
                  name="password"
                  value={
                    formData.password
                  }
                  onChange={
                    handleChange
                  }
                  icon={
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <rect
                        x="5"
                        y="11"
                        width="14"
                        height="10"
                        rx="2"
                      />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    </svg>
                  }
                />
                <button
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 bottom-3.5 text-white/30 hover:text-white/60 transition-colors"
                >
                  {showPass ? (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Forgot */}
            {tab === "login" && (
              <div className="flex justify-end mb-6">
                <button className="text-xs text-amber-400/60 hover:text-amber-400/90 transition-colors">
                  Forgot password?
                </button>
              </div>
            )}

            {/* CTA */}
            <motion.button
              onClick={handleSubmit}
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 rounded-xl text-sm font-semibold tracking-wide relative overflow-hidden"
              style={{
                background: "linear-gradient(135deg,#c9a227 0%,#f5d76e 50%,#c9a227 100%)",
                backgroundSize: "200% 100%",
                color: "#1a1000",
                boxShadow: "0 8px 28px rgba(201,162,39,0.3)",
              }}
            >
              <motion.div
                className="absolute inset-0"
                animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                style={{
                  background: "linear-gradient(135deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.15) 50%,rgba(255,255,255,0) 100%)",
                  backgroundSize: "200% 100%",
                }}
              />
              <span className="relative z-10">
                {tab === "login" ? "Continue →" : "Create account →"}
              </span>
            </motion.button>

            {/* Terms / switch */}
            <p className="text-center text-white/25 text-xs mt-5 leading-relaxed">
              {tab === "login" ? (
                <>
                  New to Forma?{" "}
                  <button onClick={() => setTab("signup")} className="text-amber-400/70 hover:text-amber-400 transition-colors">
                    Create a free account
                  </button>
                </>
              ) : (
                <>
                  By continuing you agree to our{" "}
                  <span className="text-amber-400/70 cursor-pointer hover:text-amber-400">Terms</span>
                  {" & "}
                  <span className="text-amber-400/70 cursor-pointer hover:text-amber-400">Privacy</span>
                </>
              )}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
