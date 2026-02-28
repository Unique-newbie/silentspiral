"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { insights } from "@/lib/api";
import Sidebar from "@/components/Sidebar";
import { Sparkles, RefreshCw, ArrowRight, BookOpen, Brain, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function ReflectPage() {
    const { user, token, loading: authLoading } = useAuth();
    const router = useRouter();
    const [prompt, setPrompt] = useState<string | null>(null);
    const [isDeepPrompt, setIsDeepPrompt] = useState(false);
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState<string[]>([]);

    useEffect(() => {
        if (!authLoading && !user) router.push("/auth/signin");
    }, [authLoading, user, router]);

    const fetchPrompt = async () => {
        setLoading(true);
        try {
            const res = await insights.guidedQuestion();
            setPrompt(res.question);
            setIsDeepPrompt(res.is_deep);
            setHistory((prev) => [res.question, ...prev].slice(0, 10));
        } catch {
            setPrompt("What has brought you a small sense of peace recently?");
            setIsDeepPrompt(false);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPrompt();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (authLoading) {
        return (
            <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div className="loading-spinner" />
            </div>
        );
    }
    if (!user) return null;

    return (
        <div className="app-layout">
            <Sidebar />
            <div className="app-main page-container" style={{ maxWidth: 640 }}>
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="page-header"
                    style={{ textAlign: "center" }}
                >
                    <h1 className="page-title" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                        Reflect
                        <span style={{ fontSize: "0.65rem", color: "var(--accent-light)", background: "rgba(139, 92, 246, 0.12)", padding: "3px 10px", borderRadius: 10, fontWeight: 500, verticalAlign: "middle" }}>🧠 AI-powered</span>
                    </h1>
                    <p className="page-subtitle">Gentle prompts to guide your self-reflection</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="disclaimer-banner"
                    style={{ marginBottom: 32, textAlign: "center" }}
                >
                    These prompts are for reflection only — not guidance, advice, or diagnosis.
                </motion.div>

                {/* Current prompt */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={prompt}
                        initial={{ opacity: 0, y: 20, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -15, scale: 0.97 }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="glass-card"
                        style={{
                            padding: "40px 36px",
                            textAlign: "center",
                            marginBottom: 28,
                            borderTop: "3px solid var(--accent)",
                            position: "relative",
                            overflow: "hidden",
                        }}
                    >
                        {/* Subtle glow */}
                        <div
                            style={{
                                position: "absolute",
                                top: 0,
                                left: "50%",
                                transform: "translateX(-50%)",
                                width: 200,
                                height: 100,
                                borderRadius: "50%",
                                background: "radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%)",
                                pointerEvents: "none",
                            }}
                        />
                        <motion.div
                            animate={{ rotate: [0, 5, -5, 0] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        >
                            <Sparkles size={28} color="var(--accent-light)" style={{ marginBottom: 16, position: "relative" }} />
                        </motion.div>
                        {loading ? (
                            <div style={{ display: "flex", justifyContent: "center", padding: "12px 0" }}>
                                <div className="loading-spinner" />
                            </div>
                        ) : (
                            <>
                                <p
                                    style={{
                                        fontSize: "1.2rem",
                                        lineHeight: 1.7,
                                        color: "var(--text-primary)",
                                        fontWeight: 500,
                                        position: "relative",
                                    }}
                                >
                                    {prompt}
                                </p>
                                {isDeepPrompt && (
                                    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 14, padding: "6px 14px", background: "rgba(244, 63, 94, 0.08)", border: "1px solid rgba(244, 63, 94, 0.2)", borderRadius: 20, fontSize: "0.82rem", color: "var(--rose)" }}>
                                        <AlertTriangle size={14} />
                                        Deep prompt — may surface heavy emotions. Feel free to skip.
                                    </div>
                                )}
                            </>
                        )}
                        <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 28, position: "relative" }}>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={fetchPrompt}
                                className="btn-secondary"
                                disabled={loading}
                            >
                                <RefreshCw size={15} style={{ marginRight: 6 }} />
                                New Prompt
                            </motion.button>
                            <Link href="/journal" className="btn-primary" style={{ textDecoration: "none" }}>
                                <motion.span
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                                >
                                    <BookOpen size={15} />
                                    Write About This
                                    <ArrowRight size={14} />
                                </motion.span>
                            </Link>
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* Prompt history */}
                {history.length > 1 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        <h3 style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: 12 }}>
                            Recent Prompts
                        </h3>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {history.slice(1).map((q, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="glass-card"
                                    style={{
                                        padding: "14px 18px",
                                        fontSize: "0.88rem",
                                        color: "var(--text-secondary)",
                                        lineHeight: 1.6,
                                    }}
                                >
                                    {q}
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
