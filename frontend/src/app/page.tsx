"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Feather, BarChart3, BookOpen, Sparkles, Shield, Heart,
  ArrowRight, Mic, Play, Activity, Brain, Moon, Sun,
  CheckCircle, Zap, Lock, TrendingUp
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.08 } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function LandingPage() {
  return (
    <div style={{ minHeight: "100vh", position: "relative", overflow: "hidden" }}>
      {/* Animated background orbs */}
      <motion.div
        animate={{
          x: [0, 30, -20, 0],
          y: [0, -20, 15, 0],
          scale: [1, 1.1, 0.95, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: "fixed",
          top: "5%",
          right: "10%",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
          filter: "blur(60px)",
        }}
      />
      <motion.div
        animate={{
          x: [0, -25, 20, 0],
          y: [0, 25, -15, 0],
          scale: [1, 0.95, 1.05, 1],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: "fixed",
          bottom: "5%",
          left: "-5%",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(45,212,191,0.05) 0%, transparent 70%)",
          pointerEvents: "none",
          filter: "blur(60px)",
        }}
      />
      <motion.div
        animate={{
          x: [0, 15, -10, 0],
          y: [0, -15, 10, 0],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: "fixed",
          top: "40%",
          left: "30%",
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(244,114,182,0.04) 0%, transparent 70%)",
          pointerEvents: "none",
          filter: "blur(50px)",
        }}
      />

      {/* ── Nav ──────────────────────────────── */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "20px 32px",
          maxWidth: 1200,
          margin: "0 auto",
          position: "relative",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <motion.div
            whileHover={{ rotate: 15, scale: 1.1 }}
            transition={{ type: "spring", stiffness: 300 }}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "var(--gradient-primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 20px rgba(139, 92, 246, 0.3)",
            }}
          >
            <Feather size={18} color="#fff" />
          </motion.div>
          <span style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--text-primary)" }}>
            Silent Spiral
          </span>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <Link href="#features" style={{ color: "var(--text-secondary)", fontSize: "0.9rem", textDecoration: "none", padding: "8px 12px" }}>
            Features
          </Link>
          <Link href="#how-it-works" style={{ color: "var(--text-secondary)", fontSize: "0.9rem", textDecoration: "none", padding: "8px 12px" }}>
            How It Works
          </Link>
          <Link href="/auth/signin">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="btn-secondary"
              style={{ padding: "8px 20px", fontSize: "0.9rem" }}
            >
              Sign In
            </motion.button>
          </Link>
          <Link href="/auth/signup">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary"
              style={{ padding: "8px 20px", fontSize: "0.9rem" }}
            >
              Get Started
            </motion.button>
          </Link>
        </div>
      </motion.nav>

      {/* ── Hero ──────────────────────────────── */}
      <section
        style={{
          textAlign: "center",
          padding: "60px 24px 40px",
          maxWidth: 900,
          margin: "0 auto",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 16px",
            borderRadius: 20,
            background: "rgba(139, 92, 246, 0.1)",
            border: "1px solid rgba(139, 92, 246, 0.2)",
            fontSize: "0.82rem",
            color: "var(--accent-light)",
            fontWeight: 500,
            marginBottom: 28,
          }}
        >
          <Sparkles size={14} /> Your Personal Mental-State Companion
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{
            fontSize: "clamp(2.4rem, 5.5vw, 4rem)",
            fontWeight: 800,
            lineHeight: 1.08,
            marginBottom: 24,
            background: "linear-gradient(135deg, var(--text-primary) 0%, var(--accent-light) 50%, var(--teal) 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            letterSpacing: "-0.02em",
          }}
        >
          Understand yourself
          <br />through your own words
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{
            fontSize: "1.15rem",
            color: "var(--text-secondary)",
            maxWidth: 600,
            margin: "0 auto 36px",
            lineHeight: 1.7,
          }}
        >
          Journal privately, detect emotional patterns with AI, visualize your mental landscape,
          and receive gentle insights — all without judgment.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap", marginBottom: 48 }}
        >
          <Link href="/auth/signup">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary"
              style={{ padding: "14px 36px", fontSize: "1rem" }}
            >
              <Sparkles size={18} />
              Start Free
              <ArrowRight size={16} />
            </motion.button>
          </Link>
          <Link href="#features">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="btn-secondary"
              style={{ padding: "14px 36px", fontSize: "1rem" }}
            >
              See Features
            </motion.button>
          </Link>
        </motion.div>

        {/* Product Preview Mock */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{
            maxWidth: 800,
            margin: "0 auto",
            borderRadius: 16,
            overflow: "hidden",
            border: "1px solid rgba(255,255,255,0.08)",
            background: "rgba(255,255,255,0.02)",
            padding: 4,
            boxShadow: "0 20px 80px rgba(0,0,0,0.3), 0 0 40px rgba(139,92,246,0.08)",
          }}
        >
          <div style={{
            borderRadius: 12,
            padding: "32px 24px",
            background: "linear-gradient(145deg, rgba(15,15,25,0.9), rgba(20,20,35,0.95))",
            position: "relative",
            overflow: "hidden",
          }}>
            {/* Simulated Dashboard Preview */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 16 }}>
              {[
                { label: "Entries", value: "47", color: "var(--accent-light)" },
                { label: "Streak", value: "12 days", color: "var(--teal)" },
                { label: "Intensity", value: "6.4/10", color: "var(--rose)" },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 + i * 0.1 }}
                  style={{
                    padding: "16px",
                    borderRadius: 10,
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>{stat.label}</div>
                  <div style={{ fontSize: "1.3rem", fontWeight: 700, color: stat.color }}>{stat.value}</div>
                </motion.div>
              ))}
            </div>

            {/* Emotion Bar Preview */}
            <div style={{ display: "flex", gap: 6, height: 40, alignItems: "flex-end", marginBottom: 12 }}>
              {[0.7, 0.4, 0.85, 0.3, 0.6, 0.5, 0.9, 0.45, 0.7, 0.55].map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ delay: 1.0 + i * 0.05, type: "spring", stiffness: 200 }}
                  style={{
                    flex: 1,
                    height: `${h * 100}%`,
                    borderRadius: 4,
                    background: `linear-gradient(to top, var(--accent), var(--accent-light))`,
                    opacity: 0.6 + h * 0.4,
                    transformOrigin: "bottom",
                  }}
                />
              ))}
            </div>
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", textAlign: "center" }}>
              Emotional intensity over 10 days
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Social Proof Bar ──────────────────── */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2, duration: 0.6 }}
        style={{
          textAlign: "center",
          padding: "48px 24px",
          maxWidth: 800,
          margin: "0 auto",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", gap: 40, flexWrap: "wrap", alignItems: "center" }}>
          {[
            { value: "100%", label: "Privacy-first" },
            { value: "No Ads", label: "Ever" },
            { value: "AI-Powered", label: "Emotion Detection" },
            { value: "Free", label: "To Start" },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              style={{ textAlign: "center" }}
            >
              <div style={{ fontSize: "1.3rem", fontWeight: 700, color: "var(--accent-light)" }}>{item.value}</div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 2 }}>{item.label}</div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* ── Features Grid ──────────────────────── */}
      <section
        id="features"
        style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 80px", position: "relative", zIndex: 1 }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          style={{ textAlign: "center", marginBottom: 48 }}
        >
          <span style={{ fontSize: "0.82rem", color: "var(--accent-light)", fontWeight: 600, textTransform: "uppercase", letterSpacing: 2 }}>
            Features
          </span>
          <h2 style={{
            fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
            fontWeight: 700,
            color: "var(--text-primary)",
            marginTop: 8,
          }}>
            Everything you need to understand yourself
          </h2>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 16,
          }}
        >
          {[
            {
              icon: <BookOpen size={22} />,
              title: "Guided Journaling",
              desc: "Write freely or follow AI-generated prompts designed to unlock deeper self-reflection. Voice dictation supported.",
              color: "var(--accent)",
              bg: "var(--accent-dim)",
            },
            {
              icon: <Heart size={22} />,
              title: "Emotion Detection",
              desc: "Our NLP engine silently detects joy, sadness, anger, fear, and more — mapping your emotional landscape in real-time.",
              color: "var(--rose)",
              bg: "var(--rose-dim)",
            },
            {
              icon: <BarChart3 size={22} />,
              title: "Bento Dashboard",
              desc: "A stunning visual dashboard with emotion donut charts, intensity trends, activity heatmaps, and behavioral signals.",
              color: "var(--teal)",
              bg: "var(--teal-dim)",
            },
            {
              icon: <Play size={22} />,
              title: "Video Mood Recaps",
              desc: "Programmatic Remotion videos transform your emotional data into beautiful, shareable visual stories.",
              color: "var(--amber)",
              bg: "var(--amber-dim)",
            },
            {
              icon: <Brain size={22} />,
              title: "Reflection Summaries (Opt-In)",
              desc: "Enable observational reflections about your writing patterns. These are observations and questions — never diagnoses or prescriptions.",
              color: "var(--sky)",
              bg: "var(--sky-dim)",
            },
            {
              icon: <Mic size={22} />,
              title: "Voice Journaling",
              desc: "Speak your thoughts and watch them transcribe live using the Web Speech API. Perfect for on-the-go reflection.",
              color: "#e879f9",
              bg: "rgba(232, 121, 249, 0.08)",
            },
            {
              icon: <Activity size={22} />,
              title: "Streaks & Heatmaps",
              desc: "GitHub-style activity maps track your journaling consistency. Build streaks and see your commitment grow.",
              color: "var(--teal)",
              bg: "var(--teal-dim)",
            },
            {
              icon: <Sparkles size={22} />,
              title: "Micro-Diary",
              desc: "Quick mood check-ins directly from your dashboard. Log how you're feeling in under 5 seconds — Daylio-style.",
              color: "var(--amber)",
              bg: "var(--amber-dim)",
            },
            {
              icon: <Lock size={22} />,
              title: "Privacy First",
              desc: "Your data is encrypted, never shared, and fully exportable. No third-party tracking. No advertising. Ever.",
              color: "var(--emotion-neutral)",
              bg: "rgba(148, 163, 184, 0.08)",
            },
          ].map((feature, i) => (
            <motion.div
              key={i}
              custom={i}
              variants={fadeUp}
              whileHover={{ y: -4, borderColor: `${feature.color}44` }}
              className="glass-card"
              style={{ padding: 24, cursor: "default" }}
            >
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: feature.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: feature.color,
                  marginBottom: 14,
                }}
              >
                {feature.icon}
              </motion.div>
              <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 6 }}>
                {feature.title}
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", lineHeight: 1.6 }}>
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── How It Works ──────────────────────── */}
      <section
        id="how-it-works"
        style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px 80px", position: "relative", zIndex: 1 }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{ textAlign: "center", marginBottom: 48 }}
        >
          <span style={{ fontSize: "0.82rem", color: "var(--teal)", fontWeight: 600, textTransform: "uppercase", letterSpacing: 2 }}>
            How It Works
          </span>
          <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", fontWeight: 700, color: "var(--text-primary)", marginTop: 8 }}>
            Three steps to emotional clarity
          </h2>
        </motion.div>

        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          {[
            {
              step: "01",
              title: "Journal your thoughts",
              desc: "Write freely, use AI-generated prompts, or dictate with voice. Every entry is private, timestamped, and analyzed.",
              icon: <Feather size={24} />,
              color: "var(--accent)",
            },
            {
              step: "02",
              title: "AI detects your emotions",
              desc: "Our NLP pipeline powered by distilRoBERTa silently detects emotions, measures intensity, and identifies behavioral patterns.",
              icon: <Brain size={24} />,
              color: "var(--teal)",
            },
            {
              step: "03",
              title: "Visualize & reflect",
              desc: "Explore your emotional landscape through beautiful charts, streaks, video recaps, and optional AI-generated advice.",
              icon: <TrendingUp size={24} />,
              color: "var(--rose)",
            },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.6 }}
              className="glass-card"
              style={{
                padding: "28px 32px",
                display: "flex",
                alignItems: "center",
                gap: 24,
              }}
            >
              <div style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                background: `${item.color}15`,
                border: `1px solid ${item.color}30`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: item.color,
                flexShrink: 0,
              }}>
                {item.icon}
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <span style={{ fontSize: "0.72rem", fontWeight: 700, color: item.color, textTransform: "uppercase", letterSpacing: 2 }}>
                    Step {item.step}
                  </span>
                </div>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 4 }}>
                  {item.title}
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem", lineHeight: 1.6 }}>
                  {item.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Disclaimer ──────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        style={{ maxWidth: 600, margin: "0 auto 40px", padding: "0 24px", position: "relative", zIndex: 1 }}
      >
        <div className="disclaimer-banner">
          <Shield size={14} style={{ display: "inline", marginRight: 6, verticalAlign: "middle" }} />
          This is a personal awareness tool, not a medical or diagnostic application.
          It does not replace professional support.
        </div>
      </motion.div>

      {/* ── Final CTA ──────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7 }}
        style={{
          maxWidth: 750,
          margin: "0 auto 80px",
          padding: "56px 40px",
          textAlign: "center",
          position: "relative",
          zIndex: 1,
          borderRadius: 20,
          background: "linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(45,212,191,0.04) 100%)",
          border: "1px solid rgba(139,92,246,0.15)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-50%",
            left: "50%",
            transform: "translateX(-50%)",
            width: 400,
            height: 300,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          style={{ marginBottom: 20 }}
        >
          <Feather size={36} style={{ color: "var(--accent-light)" }} />
        </motion.div>
        <h2 style={{ fontSize: "1.8rem", fontWeight: 700, marginBottom: 12, position: "relative", color: "var(--text-primary)" }}>
          Ready to listen inward?
        </h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: 32, fontSize: "1rem", position: "relative", maxWidth: 460, margin: "0 auto 32px" }}>
          Start your private journaling journey today. Completely free, no credit card required.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/auth/signup">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary"
              style={{ padding: "14px 40px", fontSize: "1rem", position: "relative" }}
            >
              <Feather size={18} />
              Create Free Account
              <ArrowRight size={16} />
            </motion.button>
          </Link>
        </div>

        <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 24, flexWrap: "wrap" }}>
          {[
            { icon: <CheckCircle size={14} />, text: "No credit card required" },
            { icon: <Lock size={14} />, text: "Data stored securely. Delete anytime." },
            { icon: <Zap size={14} />, text: "AI-powered insights" },
          ].map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.78rem", color: "var(--text-muted)" }}>
              <span style={{ color: "var(--teal)" }}>{item.icon}</span>
              {item.text}
            </div>
          ))}
        </div>
      </motion.section>

      {/* ── Footer ──────────────────────────────── */}
      <footer style={{
        textAlign: "center",
        padding: "32px 24px",
        borderTop: "1px solid rgba(255,255,255,0.05)",
        position: "relative",
        zIndex: 1,
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 8 }}>
          <Feather size={14} style={{ color: "var(--accent-light)" }} />
          <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)" }}>Silent Spiral</span>
        </div>
        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
          A quiet companion for self-awareness. Not a medical tool.
        </p>
      </footer>
    </div>
  );
}
