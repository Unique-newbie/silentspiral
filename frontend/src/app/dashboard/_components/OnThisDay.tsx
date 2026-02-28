"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { History, Calendar as CalendarIcon } from "lucide-react";
import { journals, JournalEntry } from "@/lib/api";
import { EMOTION_COLORS, EMOTION_LABELS } from "@/lib/constants";

export function OnThisDay({ token }: { token: string }) {
    const [entries, setEntries] = useState<JournalEntry[] | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            journals
                .onThisDay(token)
                .then(setEntries)
                .catch(console.error)
                .finally(() => setLoading(false));
        }
    }, [token]);

    if (loading) {
        return (
            <div className="glass-card" style={{ padding: 24, textAlign: "center" }}>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Looking back in time...</p>
            </div>
        );
    }

    if (!entries || entries.length === 0) {
        return null; // Don't show anything if there are no historical entries
    }

    const getRelativeTimeLabel = (dateStr: string) => {
        const d = new Date(dateStr);
        const today = new Date();

        let monthsDiff = (today.getFullYear() - d.getFullYear()) * 12 + today.getMonth() - d.getMonth();

        if (monthsDiff >= 11 && monthsDiff <= 13) return "1 Year Ago";
        if (monthsDiff >= 5 && monthsDiff <= 7) return "6 Months Ago";
        if (monthsDiff === 1) return "1 Month Ago";

        return "In the past";
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card"
            style={{ padding: 24 }}
        >
            <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
                <History size={16} /> On This Day
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {entries.map((entry, idx) => {
                    const emotion = entry.emotion?.dominant_emotion;
                    const isPositive = emotion ? ["joy", "surprise", "trust"].includes(emotion) : true;
                    const bgGlow = emotion ? EMOTION_COLORS[emotion] : "var(--border-color)";

                    return (
                        <motion.div
                            key={entry.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            style={{
                                padding: 16,
                                borderRadius: 12,
                                background: "var(--bg-secondary)",
                                borderLeft: `3px solid ${emotion ? EMOTION_COLORS[emotion] : "var(--border-color)"}`,
                                position: "relative",
                                overflow: "hidden"
                            }}
                        >
                            <div
                                style={{
                                    position: "absolute",
                                    top: 0,
                                    left: 0,
                                    width: "100%",
                                    height: "100%",
                                    background: `radial-gradient(circle at -20% 50%, ${bgGlow}15, transparent 60%)`,
                                    pointerEvents: "none",
                                }}
                            />

                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, position: "relative", zIndex: 1 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-secondary)", fontSize: "0.85rem", fontWeight: 500 }}>
                                    <CalendarIcon size={14} />
                                    <span>{getRelativeTimeLabel(entry.created_at)}</span>
                                </div>
                                {emotion && (
                                    <div
                                        style={{
                                            fontSize: "0.75rem",
                                            padding: "2px 8px",
                                            borderRadius: 12,
                                            background: "rgba(0,0,0,0.2)",
                                            color: EMOTION_COLORS[emotion] || "white",
                                            border: `1px solid ${EMOTION_COLORS[emotion]}40`,
                                        }}
                                    >
                                        {EMOTION_LABELS[emotion] || emotion}
                                    </div>
                                )}
                            </div>

                            <p
                                style={{
                                    fontSize: "0.95rem",
                                    color: "var(--text-primary)",
                                    lineHeight: 1.5,
                                    display: "-webkit-box",
                                    WebkitLineClamp: 3,
                                    WebkitBoxOrient: "vertical",
                                    overflow: "hidden",
                                    position: "relative",
                                    zIndex: 1
                                }}
                            >
                                {entry.content}
                            </p>
                        </motion.div>
                    );
                })}
            </div>
        </motion.div>
    );
}
