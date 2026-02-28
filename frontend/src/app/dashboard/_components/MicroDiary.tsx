"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { journals } from "@/lib/api";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";

interface MicroDiaryProps {
    token: string;
    onEntryCreated?: () => void;
}

const MOODS = [
    { emoji: "😞", label: "Low", text: "Quick check-in: Mood = Low." },
    { emoji: "😕", label: "Below Avg", text: "Quick check-in: Mood = Below Average." },
    { emoji: "😐", label: "Neutral", text: "Quick check-in: Mood = Neutral." },
    { emoji: "🙂", label: "Above Avg", text: "Quick check-in: Mood = Above Average." },
    { emoji: "😄", label: "High", text: "Quick check-in: Mood = High." },
];

export function MicroDiary({ token, onEntryCreated }: MicroDiaryProps) {
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleLogMood = async (mood: typeof MOODS[0]) => {
        setSubmitting(true);
        try {
            await journals.create(
                token,
                `Quick Check-in: I am ${mood.text}`
            );
            setSuccess(true);
            if (onEntryCreated) {
                // Give it a moment to show success state before refreshing
                setTimeout(onEntryCreated, 1500);
            }
            setTimeout(() => setSuccess(false), 3000);
        } catch (error) {
            console.error("Failed to log mood:", error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="glass-card" style={{ padding: "24px", position: "relative", overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <Sparkles size={18} color="var(--accent-light)" />
                <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)" }}>
                    Quick Check-In
                </h3>
            </div>

            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: 20 }}>
                How are you feeling right now? Tap to log instantly.
            </p>

            <AnimatePresence mode="wait">
                {success ? (
                    <motion.div
                        key="success"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: "20px 0",
                            gap: 12,
                        }}
                    >
                        <CheckCircle2 size={40} color="var(--teal)" />
                        <span style={{ fontSize: "0.95rem", color: "var(--text-secondary)", fontWeight: 500 }}>
                            Mood logged!
                        </span>
                    </motion.div>
                ) : (
                    <motion.div
                        key="moods"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{ display: "flex", justifyContent: "space-between", gap: 8 }}
                    >
                        {MOODS.map((mood, idx) => (
                            <motion.button
                                key={mood.label}
                                disabled={submitting}
                                whileHover={{ scale: 1.15, y: -5 }}
                                whileTap={{ scale: 0.9 }}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                onClick={() => handleLogMood(mood)}
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    gap: 6,
                                    background: "transparent",
                                    border: "none",
                                    cursor: submitting ? "not-allowed" : "pointer",
                                    padding: 8,
                                    borderRadius: 12,
                                    opacity: submitting ? 0.5 : 1,
                                    transition: "background 0.2s",
                                }}
                                className="hover:bg-white/5"
                            >
                                <span style={{ fontSize: "2rem", filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.2))" }}>
                                    {mood.emoji}
                                </span>
                                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 500 }}>
                                    {mood.label}
                                </span>
                            </motion.button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {submitting && !success && (
                <div style={{ position: "absolute", top: 20, right: 20 }}>
                    <Loader2 size={16} className="spin" color="var(--text-muted)" />
                </div>
            )}
        </div>
    );
}
