"use client";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Heart, TrendingUp, MessageCircle, Eye, Info } from "lucide-react";
import type { ReflectionItem, ReflectionSummaryResponse } from "@/lib/api";

/**
 * Type configuration for reflection items.
 * Uses ONLY neutral/positive colors — no red, no orange, no alert colors.
 */
const typeConfig: Record<string, { color: string; icon: React.ReactNode; bg: string }> = {
    uplift: { color: "#34d399", icon: <Heart size={16} />, bg: "rgba(52,211,153,0.08)" },
    observation: { color: "#a78bfa", icon: <Eye size={16} />, bg: "rgba(167,139,250,0.08)" },
    theme: { color: "#60a5fa", icon: <TrendingUp size={16} />, bg: "rgba(96,165,250,0.08)" },
    neutral: { color: "#94a3b8", icon: <Info size={16} />, bg: "rgba(148,163,184,0.08)" },
};

interface ReflectionSummaryCardProps {
    data: ReflectionSummaryResponse | null;
    loading: boolean;
}

export default function ReflectionSummaryCard({ data, loading }: ReflectionSummaryCardProps) {
    if (loading) {
        return (
            <div className="glass-card" style={{ padding: 24, gridColumn: "1 / -1" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-muted)" }}>
                    <div className="loading-spinner" style={{ width: 16, height: 16 }} />
                    <span style={{ fontSize: "0.88rem" }}>Preparing your reflection summary...</span>
                </div>
            </div>
        );
    }

    if (!data) return null;

    if (data.status === "insufficient_data") {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card"
                style={{ padding: 24, gridColumn: "1 / -1" }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <Sparkles size={18} style={{ color: "var(--accent-light)" }} />
                    <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)" }}>Reflection Summary</h3>
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>{data.message}</p>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-card"
            style={{ padding: 24, gridColumn: "1 / -1" }}
        >
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: "linear-gradient(135deg, var(--accent), var(--accent-light))",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}>
                        <Sparkles size={18} style={{ color: "#fff" }} />
                    </div>
                    <div>
                        <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>Reflection Summary</h3>
                        {data.emotional_summary && (
                            <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                                Based on {data.emotional_summary.total_entries_analyzed} entries · Avg expression strength: {data.emotional_summary.average_intensity}/10
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Emotional Summary Bar */}
            {data.emotional_summary && (
                <div style={{
                    display: "flex",
                    gap: 12,
                    marginBottom: 20,
                    padding: "12px 16px",
                    borderRadius: 10,
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.06)",
                }}>
                    <div style={{ flex: 1 }}>
                        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1 }}>Most Frequent</span>
                        <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--accent-light)", textTransform: "capitalize", marginTop: 2 }}>
                            {data.emotional_summary.most_frequent_emotion}
                        </div>
                    </div>
                    {data.emotional_summary.secondary_emotion && (
                        <div style={{ flex: 1 }}>
                            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1 }}>Secondary</span>
                            <div style={{ fontSize: "0.95rem", fontWeight: 500, color: "var(--text-primary)", textTransform: "capitalize", marginTop: 2 }}>
                                {data.emotional_summary.secondary_emotion}
                            </div>
                        </div>
                    )}
                    <div style={{ flex: 1 }}>
                        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1 }}>Expression Strength</span>
                        <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--text-primary)", marginTop: 2 }}>
                            {data.emotional_summary.average_intensity}/10
                        </div>
                    </div>
                </div>
            )}

            {/* Reflection Items */}
            <AnimatePresence>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {data.reflections.map((item, i) => {
                        const config = typeConfig[item.type] || typeConfig.neutral;
                        return (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1, duration: 0.4 }}
                                style={{
                                    padding: "14px 16px",
                                    borderRadius: 10,
                                    background: config.bg,
                                    borderLeft: `3px solid ${config.color}`,
                                }}
                            >
                                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                                    <span style={{ color: config.color }}>{config.icon}</span>
                                    <span style={{ fontSize: "0.88rem", fontWeight: 600, color: config.color }}>{item.title}</span>
                                </div>
                                <p style={{ fontSize: "0.83rem", color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>
                                    {item.body}
                                </p>
                            </motion.div>
                        );
                    })}
                </div>
            </AnimatePresence>

            {/* Disclaimer */}
            {data.disclaimer && (
                <p style={{
                    fontSize: "0.72rem",
                    color: "var(--text-muted)",
                    marginTop: 16,
                    padding: "8px 12px",
                    borderRadius: 8,
                    background: "rgba(255,255,255,0.02)",
                    fontStyle: "italic",
                    lineHeight: 1.5,
                }}>
                    📝 {data.disclaimer}
                </p>
            )}
        </motion.div>
    );
}
