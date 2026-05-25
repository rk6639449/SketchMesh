/**
 * Techie Picasso — Dashboard.jsx
 * Stack: React + Tailwind CSS + Framer Motion + Lucide React + React Router DOM
 */

import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import {
  Layers, Bell, Settings, LogOut, Plus, Hash, Clock,
  ArrowRight, Zap, Users, Radio, RefreshCw, PenTool,
  Briefcase, LayoutGrid, Activity, ChevronRight,
  Sparkles, Copy, Check, X, Menu, LayoutDashboard,
  BookOpen, Flame, Star, TrendingUp, Globe, Crown,
  Brush, GitBranch, MessageSquare, Shield,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const genRoomId = () =>
  Math.random().toString(36).substring(2, 8).toUpperCase();

const timeAgo = (ms) => {
  const diff = Date.now() - ms;
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

// ─── Static Data ──────────────────────────────────────────────────────────────
const RECENT_ROOMS = [
  { id: "K9X2MF", name: "Product Roadmap", participants: 5, lastActive: Date.now() - 180000,  color: "#a78bfa" },
  { id: "BQ7YZR", name: "UI Sprint Board",  participants: 3, lastActive: Date.now() - 3600000, color: "#f59e0b" },
  { id: "PL3NWC", name: "Team Standup",     participants: 8, lastActive: Date.now() - 86400000,color: "#34d399" },
];

const TEMPLATES = [
  { id: "wb",  label: "Whiteboard",      icon: Brush,       color: "#a78bfa", desc: "Open canvas for freeform ideas"  },
  { id: "bs",  label: "Brainstorm",      icon: Sparkles,    color: "#f59e0b", desc: "Mind-map and cluster concepts"    },
  { id: "fc",  label: "Flowchart",       icon: GitBranch,   color: "#34d399", desc: "Map processes and workflows"      },
  { id: "td",  label: "Team Discussion", icon: MessageSquare,color: "#f472b6",desc: "Collaborate and comment together" },
];

const FEATURES = [
  { icon: Radio,       label: "Real-time Sync",        desc: "Changes reflected instantly across all devices.", color: "#a78bfa" },
  { icon: Users,       label: "Multiplayer Rooms",     desc: "Invite unlimited collaborators to any board.",    color: "#f59e0b" },
  { icon: Zap,         label: "Instant Connection",    desc: "Socket.IO powered — zero-latency drawing.",       color: "#34d399" },
  { icon: PenTool,     label: "Canvas Drawing",        desc: "Full suite of professional drawing tools.",       color: "#f472b6" },
  { icon: Globe,       label: "Live Participants",     desc: "See who's online and what they're working on.",   color: "#60a5fa" },
  { icon: Shield,      label: "Secure Rooms",          desc: "Private rooms with unique IDs — invite only.",    color: "#fb923c" },
];

const NAV_ITEMS = [
  { id: "dashboard",  label: "Dashboard",  icon: LayoutDashboard },
  { id: "rooms",      label: "My Rooms",   icon: Layers          },
  { id: "templates",  label: "Templates",  icon: BookOpen        },
  { id: "activity",   label: "Activity",   icon: Activity        },
  { id: "settings",   label: "Settings",   icon: Settings        },
];

// ─── Animation Variants ───────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

const stagger = (delay = 0.07) => ({
  hidden: {},
  show:   { transition: { staggerChildren: delay } },
});

const cardHover = {
  rest:  { y: 0,  boxShadow: "0 4px 32px rgba(0,0,0,0.3)" },
  hover: { y: -4, boxShadow: "0 16px 48px rgba(0,0,0,0.5)", transition: { duration: 0.25, ease: "easeOut" } },
};

// ─── Shared UI ────────────────────────────────────────────────────────────────
function Glass({ children, className = "", style = {} }) {
  return (
    <div
      className={`rounded-2xl border border-white/[0.06] backdrop-blur-xl ${className}`}
      style={{ background: "rgba(12, 10, 26, 0.75)", ...style }}
    >
      {children}
    </div>
  );
}

function GlowButton({ children, onClick, variant = "primary", className = "", disabled = false }) {
  const base = "relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-50";
  const styles = {
    primary: "text-white bg-gradient-to-br from-violet-600 to-violet-800 hover:from-violet-500 hover:to-violet-700 shadow-[0_0_24px_rgba(124,58,237,0.45)] hover:shadow-[0_0_36px_rgba(124,58,237,0.65)]",
    amber:   "text-amber-900 bg-gradient-to-br from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 shadow-[0_0_24px_rgba(245,158,11,0.4)] hover:shadow-[0_0_36px_rgba(245,158,11,0.6)]",
    ghost:   "text-slate-300 border border-white/10 hover:border-white/20 hover:bg-white/[0.04] hover:text-white",
  };
  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={`${base} ${styles[variant]} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </motion.button>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function Sidebar({ active, setActive, collapsed, setCollapsed }) {
  return (
    <motion.aside
      animate={{ width: collapsed ? 68 : 220 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="hidden md:flex flex-col flex-shrink-0 h-full overflow-hidden border-r border-white/[0.06] relative z-10"
      style={{ background: "rgba(8, 6, 20, 0.85)" }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-white/[0.06]">
        <div className="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #7c3aed, #a78bfa)" }}>
          <Layers size={18} className="text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}
              className="font-bold text-white text-sm tracking-tight whitespace-nowrap"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
            >
              Techie <span className="text-violet-400">Picasso</span>
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <motion.button
              key={item.id}
              whileHover={{ x: collapsed ? 0 : 3 }}
              onClick={() => setActive(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 text-sm font-medium ${
                isActive
                  ? "text-violet-300 bg-violet-500/15 shadow-[inset_0_0_0_1px_rgba(167,139,250,0.2)]"
                  : "text-slate-500 hover:text-slate-200 hover:bg-white/[0.04]"
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={17} className="flex-shrink-0" />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(v => !v)}
        className="mx-auto mb-4 w-8 h-8 rounded-xl flex items-center justify-center text-slate-600 hover:text-slate-300 hover:bg-white/[0.06] transition-all"
      >
        <ChevronRight size={14} className={`transition-transform ${collapsed ? "" : "rotate-180"}`} />
      </button>
    </motion.aside>
  );
}

// ─── Navbar ───────────────────────────────────────────────────────────────────
function Navbar({ user, onLogout, onMobileMenu }) {
  const [notifOpen, setNotifOpen] = useState(false);

  const initials = user?.name
    ? user.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)
    : "TP";

  return (
    <header
      className="sticky top-0 z-50 flex items-center px-5 h-16 border-b border-white/[0.06] backdrop-blur-xl flex-shrink-0"
      style={{ background: "rgba(8, 6, 20, 0.85)" }}
    >
      {/* Mobile logo */}
      <div className="flex md:hidden items-center gap-2 mr-4">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #7c3aed, #a78bfa)" }}>
          <Layers size={16} className="text-white" />
        </div>
        <span className="font-bold text-white text-sm">Techie <span className="text-violet-400">Picasso</span></span>
      </div>

      {/* Mobile menu */}
      <button onClick={onMobileMenu} className="md:hidden text-slate-400 hover:text-slate-200 mr-2">
        <Menu size={20} />
      </button>

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        {/* Notifications */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
            onClick={() => setNotifOpen(v => !v)}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-200 hover:bg-white/[0.06] transition-all relative"
          >
            <Bell size={17} />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-violet-400" />
          </motion.button>
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.95 }}
                className="absolute right-0 top-11 w-72 rounded-2xl p-4 shadow-2xl z-50 border border-white/[0.08]"
                style={{ background: "rgba(12, 10, 26, 0.97)" }}
              >
                <p className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wider">Notifications</p>
                {[
                  { icon: Users, text: "Sneha joined your room K9X2MF", time: "2m ago", color: "#a78bfa" },
                  { icon: Star,  text: "Room BQ7YZR had 3 new drawings", time: "1h ago", color: "#f59e0b" },
                ].map((n, i) => (
                  <div key={i} className="flex items-start gap-3 py-2.5 border-b border-white/[0.05] last:border-0">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${n.color}18` }}>
                      <n.icon size={14} style={{ color: n.color }} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-300 leading-relaxed">{n.text}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{n.time}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Settings */}
        <motion.button
          whileHover={{ scale: 1.08, rotate: 20 }} whileTap={{ scale: 0.92 }}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-200 hover:bg-white/[0.06] transition-all"
        >
          <Settings size={17} />
        </motion.button>

        {/* Divider */}
        <div className="w-px h-6 bg-white/10 mx-1" />

        {/* User */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-violet-300"
            style={{ background: "rgba(167,139,250,0.15)", border: "1.5px solid rgba(167,139,250,0.25)" }}>
            {initials}
          </div>
          <span className="text-sm font-medium text-slate-300 hidden sm:block max-w-[120px] truncate">
            {user?.name || "Creator"}
          </span>
        </div>

        {/* Logout */}
        <motion.button
          whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
          onClick={onLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all"
        >
          <LogOut size={13} /> <span className="hidden sm:inline">Logout</span>
        </motion.button>
      </div>
    </header>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero({ onCreateRoom, onJoinScroll }) {
  return (
    <motion.section
      variants={stagger(0.12)}
      initial="hidden" animate="show"
      className="relative pt-10 pb-14 px-1 text-center overflow-hidden"
    >
      {/* bg glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full opacity-20"
          style={{ background: "radial-gradient(ellipse, #7c3aed 0%, transparent 70%)", filter: "blur(60px)" }} />
        <div className="absolute top-8 left-1/2 -translate-x-[30%] w-[300px] h-[200px] rounded-full opacity-10"
          style={{ background: "radial-gradient(ellipse, #f59e0b 0%, transparent 70%)", filter: "blur(40px)" }} />
      </div>

      <motion.div variants={fadeUp} className="relative">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium text-violet-300 mb-6"
          style={{ background: "rgba(167,139,250,0.1)", border: "1px solid rgba(167,139,250,0.25)" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          Real-time Collaboration Platform
        </span>
      </motion.div>

      <motion.h1
        variants={fadeUp}
        className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.1] mb-4 tracking-tight"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        Create.{" "}
        <span className="text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(135deg, #a78bfa, #7c3aed)" }}>
          Collaborate.
        </span>
        <br />
        <span className="text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(135deg, #f59e0b, #fbbf24)" }}>
          Draw
        </span>{" "}
        Together.
      </motion.h1>

      <motion.p variants={fadeUp} className="text-slate-400 text-base sm:text-lg max-w-lg mx-auto mb-8 leading-relaxed">
        Real-time collaborative whiteboard for teams, students and creators.
      </motion.p>

      <motion.div variants={fadeUp} className="flex items-center justify-center gap-3 flex-wrap">
        <GlowButton onClick={onCreateRoom} variant="primary">
          <Plus size={16} /> Create Room
        </GlowButton>
        <GlowButton onClick={onJoinScroll} variant="ghost">
          <Hash size={16} /> Join Room <ArrowRight size={14} />
        </GlowButton>
      </motion.div>

      {/* Floating stat pills */}
      <motion.div
        variants={fadeUp}
        className="flex items-center justify-center gap-4 mt-10 flex-wrap"
      >
        {[
          { icon: Users, label: "1,200+ creators", color: "#a78bfa" },
          { icon: Flame, label: "4,800+ rooms",    color: "#f59e0b" },
          { icon: TrendingUp, label: "Zero latency sync", color: "#34d399" },
        ].map((s, i) => (
          <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium text-slate-400"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <s.icon size={12} style={{ color: s.color }} /> {s.label}
          </div>
        ))}
      </motion.div>
    </motion.section>
  );
}

// ─── Quick Actions ─────────────────────────────────────────────────────────────
function QuickActions({ joinRef }) {
  const navigate = useNavigate();
  const [joinId, setJoinId]     = useState("");
  const [joinErr, setJoinErr]   = useState("");
  const [copied, setCopied]     = useState(null);

  const handleCreate = () => {
    const id = genRoomId();
    navigate(`/room/${id}`);
  };

  const handleJoin = () => {
    const trimmed = joinId.trim().toUpperCase();
    if (!trimmed) { setJoinErr("Please enter a Room ID."); return; }
    if (trimmed.length < 4) { setJoinErr("Room ID too short."); return; }
    navigate(`/room/${trimmed}`);
  };

  const handleCopy = (id) => {
    navigator.clipboard.writeText(id).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <motion.section
      variants={stagger(0.1)}
      initial="hidden" whileInView="show" viewport={{ once: true }}
      className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6"
    >
      {/* Create Room */}
      <motion.div variants={fadeUp} whileHover="hover" initial="rest" animate="rest">
        <motion.div variants={cardHover}>
          <Glass className="p-6 h-full flex flex-col">
            <div className="w-11 h-11 rounded-xl mb-4 flex items-center justify-center"
              style={{ background: "rgba(167,139,250,0.15)", border: "1px solid rgba(167,139,250,0.25)" }}>
              <Plus size={20} className="text-violet-400" />
            </div>
            <h3 className="text-white font-semibold text-base mb-1.5">Create New Room</h3>
            <p className="text-slate-500 text-sm leading-relaxed flex-1 mb-5">
              Instantly spin up a private collaborative whiteboard. Share the ID with your team.
            </p>
            <GlowButton onClick={handleCreate} variant="primary" className="self-start">
              <Plus size={14} /> Create Room
            </GlowButton>
          </Glass>
        </motion.div>
      </motion.div>

      {/* Join Room */}
      <motion.div variants={fadeUp} whileHover="hover" initial="rest" animate="rest" ref={joinRef}>
        <motion.div variants={cardHover}>
          <Glass className="p-6 h-full flex flex-col">
            <div className="w-11 h-11 rounded-xl mb-4 flex items-center justify-center"
              style={{ background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.25)" }}>
              <Hash size={20} className="text-amber-400" />
            </div>
            <h3 className="text-white font-semibold text-base mb-1.5">Join Existing Room</h3>
            <p className="text-slate-500 text-sm leading-relaxed flex-1 mb-5">
              Enter a Room ID to join a live session and collaborate in real-time.
            </p>
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={joinId}
                  onChange={e => { setJoinId(e.target.value); setJoinErr(""); }}
                  onKeyDown={e => e.key === "Enter" && handleJoin()}
                  placeholder="e.g. K9X2MF"
                  maxLength={8}
                  className="flex-1 px-3 py-2.5 rounded-xl text-sm text-slate-200 placeholder-slate-600 outline-none focus:ring-1 focus:ring-amber-500/40 transition-all font-mono uppercase"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
                />
                <GlowButton onClick={handleJoin} variant="amber">
                  Join
                </GlowButton>
              </div>
              <AnimatePresence>
                {joinErr && (
                  <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="text-xs text-red-400 flex items-center gap-1.5">
                    <X size={11} /> {joinErr}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </Glass>
        </motion.div>
      </motion.div>

      {/* Recent Rooms */}
      <motion.div variants={fadeUp} className="md:col-span-2">
        <Glass className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-slate-500" />
              <h3 className="text-white font-semibold text-base">Recent Rooms</h3>
            </div>
            <span className="text-xs text-slate-600">{RECENT_ROOMS.length} rooms</span>
          </div>

          {RECENT_ROOMS.length === 0 ? (
            <EmptyRooms />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {RECENT_ROOMS.map((room, i) => (
                <motion.div
                  key={room.id}
                  initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                  className="flex flex-col gap-3 p-4 rounded-xl border border-white/[0.06] hover:border-white/[0.1] transition-all cursor-pointer"
                  style={{ background: "rgba(255,255,255,0.025)" }}
                  onClick={() => navigate(`/room/${room.id}`)}
                >
                  <div className="flex items-start justify-between">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                      style={{ background: `${room.color}18`, border: `1px solid ${room.color}33` }}>
                      <Layers size={15} style={{ color: room.color }} />
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); handleCopy(room.id); }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-300 transition-colors"
                      title="Copy ID"
                    >
                      {copied === room.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    </button>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-200">{room.name}</p>
                    <p className="text-xs font-mono text-slate-600 mt-0.5">{room.id}</p>
                  </div>

                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <Users size={11} /> {room.participants}
                      <span className="ml-1">{timeAgo(room.lastActive)}</span>
                    </div>
                    <span className="text-xs text-violet-400 font-medium flex items-center gap-1">
                      Join <ArrowRight size={10} />
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </Glass>
      </motion.div>
    </motion.section>
  );
}

// ─── Templates ────────────────────────────────────────────────────────────────
function Templates() {
  const navigate = useNavigate();
  return (
    <motion.section
      variants={stagger(0.08)}
      initial="hidden" whileInView="show" viewport={{ once: true }}
      className="mb-6"
    >
      <motion.div variants={fadeUp} className="flex items-center gap-2 mb-4">
        <LayoutGrid size={16} className="text-slate-500" />
        <h2 className="text-white font-semibold text-base">Templates</h2>
        <span className="text-xs text-slate-600 ml-1">Start faster</span>
      </motion.div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {TEMPLATES.map((t, i) => {
          const Icon = t.icon;
          return (
            <motion.div
              key={t.id}
              variants={fadeUp}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.97 }}
              className="flex flex-col items-center gap-3 p-5 rounded-2xl border border-white/[0.06] hover:border-white/[0.12] cursor-pointer transition-all group"
              style={{ background: "rgba(12, 10, 26, 0.75)" }}
              onClick={() => navigate(`/room/${genRoomId()}`)}
            >
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110"
                style={{ background: `${t.color}15`, border: `1px solid ${t.color}30` }}>
                <Icon size={20} style={{ color: t.color }} />
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-slate-200">{t.label}</p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{t.desc}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}

// ─── Features ─────────────────────────────────────────────────────────────────
function Features() {
  return (
    <motion.section
      variants={stagger(0.07)}
      initial="hidden" whileInView="show" viewport={{ once: true }}
      className="mb-6"
    >
      <motion.div variants={fadeUp} className="flex items-center gap-2 mb-4">
        <Sparkles size={16} className="text-amber-400" />
        <h2 className="text-white font-semibold text-base">Platform Features</h2>
      </motion.div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {FEATURES.map((f, i) => {
          const Icon = f.icon;
          return (
            <motion.div
              key={i} variants={fadeUp}
              whileHover={{ y: -3, transition: { duration: 0.2 } }}
              className="flex items-start gap-4 p-5 rounded-2xl border border-white/[0.05] hover:border-white/[0.1] transition-all"
              style={{ background: "rgba(255,255,255,0.025)" }}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${f.color}15`, border: `1px solid ${f.color}28` }}>
                <Icon size={17} style={{ color: f.color }} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-200 mb-1">{f.label}</p>
                <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
function EmptyRooms() {
  const navigate = useNavigate();
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-12 gap-4"
    >
      <motion.div
        animate={{ rotate: [0, 8, -8, 0] }}
        transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
        className="w-16 h-16 rounded-2xl flex items-center justify-center"
        style={{ background: "rgba(167,139,250,0.08)", border: "1px solid rgba(167,139,250,0.2)" }}
      >
        <Layers size={28} className="text-violet-400 opacity-40" />
      </motion.div>
      <p className="text-slate-400 font-medium">No recent rooms yet</p>
      <p className="text-slate-600 text-sm">Create your first room to get started</p>
      <GlowButton onClick={() => navigate(`/room/${genRoomId()}`)} variant="primary">
        <Plus size={14} /> Create First Room
      </GlowButton>
    </motion.div>
  );
}

// ─── Mobile Drawer ────────────────────────────────────────────────────────────
function MobileDrawer({ open, onClose, active, setActive }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="fixed left-0 top-0 bottom-0 z-50 w-64 flex flex-col border-r border-white/[0.06]"
            style={{ background: "rgba(8,6,20,0.98)" }}
          >
            <div className="flex items-center justify-between px-4 h-16 border-b border-white/[0.06]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, #7c3aed, #a78bfa)" }}>
                  <Layers size={16} className="text-white" />
                </div>
                <span className="font-bold text-white text-sm">Techie <span className="text-violet-400">Picasso</span></span>
              </div>
              <button onClick={onClose} className="text-slate-500 hover:text-slate-300">
                <X size={16} />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {NAV_ITEMS.map(item => {
                const Icon = item.icon;
                const isActive = active === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setActive(item.id); onClose(); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive ? "text-violet-300 bg-violet-500/15" : "text-slate-500 hover:text-slate-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    <Icon size={16} /> {item.label}
                  </button>
                );
              })}
            </nav>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Dashboard (main) ─────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const joinRef  = useRef(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNav, setActiveNav]               = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen]     = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    // Fallback: also check localStorage directly
    const stored = localStorage.getItem("tp_user");
    if (!user && !stored) navigate("/login", { replace: true });
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleCreateRoom = () => navigate(`/room/${genRoomId()}`);

  const scrollToJoin = () =>
    joinRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{
        background: "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(109,40,217,0.14) 0%, transparent 60%), #060412",
        fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      }}
    >
      {/* Sidebar */}
      <Sidebar
        active={activeNav}
        setActive={setActiveNav}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />

      {/* Mobile drawer */}
      <MobileDrawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        active={activeNav}
        setActive={setActiveNav}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar
          user={user}
          onLogout={handleLogout}
          onMobileMenu={() => setMobileMenuOpen(true)}
        />

        {/* Scrollable body */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-8 pb-12" style={{ scrollbarWidth: "thin", scrollbarColor: "#2d2060 transparent" }}>
          <div className="max-w-5xl mx-auto">
            <Hero onCreateRoom={handleCreateRoom} onJoinScroll={scrollToJoin} />
            <QuickActions joinRef={joinRef} />
            <Templates />
            <Features />

            {/* Footer note */}
            <motion.p
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
              className="text-center text-xs text-slate-700 mt-8 pb-4"
            >
              Techie Picasso © {new Date().getFullYear()} · Socket.IO powered real-time collaboration
            </motion.p>
          </div>
        </main>
      </div>
    </div>
  );
}
