"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, X, ExternalLink } from "lucide-react";

/**
 * CrisisSupportCard — A STATIC crisis support card.
 *
 * This is NOT a prediction or scoring system.
 * It simply displays helpline information when crisis keywords
 * are detected in user text.
 *
 * - No escalation logic
 * - No risk scoring
 * - Dismissable (localStorage flag)
 */

const HELPLINES = [
    { country: "US", name: "988 Suicide & Crisis Lifeline", number: "988", url: "https://988lifeline.org" },
    { country: "US", name: "Crisis Text Line", number: "Text HOME to 741741", url: "https://www.crisistextline.org" },
    { country: "UK", name: "Samaritans", number: "116 123", url: "https://www.samaritans.org" },
    { country: "IN", name: "iCall", number: "9152987821", url: "https://icallhelpline.org" },
    { country: "🌐", name: "Befrienders Worldwide", number: "", url: "https://befrienders.org" },
];

// Client-side crisis keyword detection (mirrors backend safety.py)
const CRISIS_KEYWORDS = [
    "suicide", "suicidal", "kill myself", "end my life", "end it all",
    "want to die", "wanna die", "don't want to live", "no reason to live",
    "self-harm", "self harm", "hurt myself", "cutting myself",
    "overdose", "take my life", "better off dead",
    "can't go on", "can't take it anymore", "give up on life",
    "nothing left", "no way out", "ending it",
];

export function detectCrisisKeywords(text: string): boolean {
    const lower = text.toLowerCase();
    return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

interface CrisisSupportCardProps {
    visible: boolean;
    onDismiss?: () => void;
}

export default function CrisisSupportCard({ visible, onDismiss }: CrisisSupportCardProps) {
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        // Check if permanently dismissed
        const permanentlyDismissed = localStorage.getItem("crisis_card_dismissed");
        if (permanentlyDismissed === "true") {
            setDismissed(true);
        }
    }, []);

    if (!visible || dismissed) return null;

    const handleDismiss = () => {
        setDismissed(true);
        onDismiss?.();
    };

    const handleDismissPermanently = () => {
        localStorage.setItem("crisis_card_dismissed", "true");
        setDismissed(true);
        onDismiss?.();
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                style={{
                    padding: "20px 24px",
                    borderRadius: 12,
                    background: "rgba(96, 165, 250, 0.06)",
                    border: "1px solid rgba(96, 165, 250, 0.15)",
                    marginBottom: 20,
                    position: "relative",
                }}
            >
                {/* Dismiss button */}
                <button
                    onClick={handleDismiss}
                    style={{
                        position: "absolute",
                        top: 12,
                        right: 12,
                        background: "none",
                        border: "none",
                        color: "var(--text-muted)",
                        cursor: "pointer",
                        padding: 4,
                    }}
                    title="Dismiss"
                >
                    <X size={16} />
                </button>

                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                    <Phone size={18} style={{ color: "#60a5fa" }} />
                    <h3 style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>
                        Support is available
                    </h3>
                </div>

                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 16 }}>
                    This app is not equipped to help in a crisis. If you or someone you know feels unsafe, please reach out to a support service.
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {HELPLINES.map((line, i) => (
                        <a
                            key={i}
                            href={line.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "8px 12px",
                                borderRadius: 8,
                                background: "rgba(255,255,255,0.03)",
                                border: "1px solid rgba(255,255,255,0.06)",
                                textDecoration: "none",
                                color: "var(--text-primary)",
                                fontSize: "0.85rem",
                                transition: "background 0.2s",
                            }}
                        >
                            <div>
                                <span style={{ fontWeight: 600 }}>{line.country}</span>
                                <span style={{ margin: "0 8px", color: "var(--text-muted)" }}>·</span>
                                <span>{line.name}</span>
                                {line.number && (
                                    <span style={{ marginLeft: 8, color: "#60a5fa", fontWeight: 500 }}>{line.number}</span>
                                )}
                            </div>
                            <ExternalLink size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                        </a>
                    ))}
                </div>

                <button
                    onClick={handleDismissPermanently}
                    style={{
                        marginTop: 12,
                        background: "none",
                        border: "none",
                        color: "var(--text-muted)",
                        cursor: "pointer",
                        fontSize: "0.78rem",
                        textDecoration: "underline",
                        padding: 0,
                    }}
                >
                    Don&apos;t show this again
                </button>
            </motion.div>
        </AnimatePresence>
    );
}
