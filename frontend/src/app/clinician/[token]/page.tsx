"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { therapist } from "@/lib/api";
import { EmotionDonutChart } from "@/app/dashboard/_components/EmotionDonutChart";
import { EMOTION_COLORS, EMOTION_LABELS } from "@/lib/constants";
import { Shield, TrendingUp, TrendingDown, Minus, Brain, Lock } from "lucide-react";

export default function ClinicianDashboard() {
    const params = useParams();
    const token = params.token as string;

    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (token) {
            therapist.getInsights(token)
                .then(setData)
                .catch((e) => setError("Invalid or expired sharing token. The user may have revoked access."))
                .finally(() => setLoading(false));
        }
    }, [token]);

    if (loading) {
        return (
            <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div className="loading-spinner" />
            </div>
        );
    }

    if (error || !data) {
        return (
            <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
                <div className="glass-card" style={{ padding: 40, textAlign: "center", maxWidth: 400 }}>
                    <Shield size={48} color="var(--text-muted)" style={{ margin: "0 auto 20px" }} />
                    <h2 style={{ color: "var(--text-primary)", marginBottom: 12 }}>Access Denied</h2>
                    <p style={{ color: "var(--text-muted)", lineHeight: 1.6 }}>{error}</p>
                </div>
            </div>
        );
    }

    const { display_name, insights } = data;
    const { emotion_distribution, dominant_emotions, trends, patterns, journal_stats, ai_mood_reasons } = insights;

    const EMOTION_EMOJI: Record<string, string> = {
        joy: "😊", sadness: "😢", anger: "😠", fear: "😨",
        surprise: "😲", disgust: "🤢", neutral: "😐", mixed: "🌀",
    };

    const domEmotionKey = dominant_emotions[0] || "mixed";

    return (
        <div style={{ minHeight: "100vh", padding: "clamp(20px, 4vw, 40px) clamp(12px, 3vw, 20px)" }}>
            <div style={{ maxWidth: 1000, margin: "0 auto" }}>

                <header style={{ marginBottom: 40, textAlign: "center" }}>
                    <h1 style={{ fontSize: "2rem", color: "var(--text-primary)", marginBottom: 8 }}>
                        Client Insights
                    </h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>
                        Observational data for: <strong style={{ color: "var(--accent)" }}>{display_name}</strong>
                    </p>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 16, padding: "8px 16px", background: "rgba(52, 211, 153, 0.1)", color: "#34d399", borderRadius: 20, fontSize: "0.85rem", border: "1px solid rgba(52, 211, 153, 0.2)" }}>
                        <Shield size={14} /> Secure Read-Only Access
                    </div>
                </header>

                <div className="bento-grid">
                    {/* Summary Stats */}
                    <div className="bento-item bento-large glass-card" style={{ padding: 30 }}>
                        <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: 20, color: "var(--text-primary)" }}>
                            30-Day Overview
                        </h3>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 20 }}>
                            <div>
                                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: 6 }}>Entries Logged</p>
                                <p style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)" }}>
                                    {journal_stats.total_entries}
                                </p>
                            </div>
                            <div>
                                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: 6 }}>Word Count</p>
                                <p style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)" }}>
                                    {(journal_stats.total_words || 0).toLocaleString()}
                                </p>
                            </div>
                            <div>
                                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: 6 }}>Primary Emotion</p>
                                <p style={{ fontSize: "1.8rem", fontWeight: 700, color: EMOTION_COLORS[domEmotionKey] || "var(--text-primary)" }}>
                                    {EMOTION_LABELS[domEmotionKey] || domEmotionKey}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Emotion Distribution */}
                    <div className="bento-item glass-card" style={{ padding: 24 }}>
                        <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 20, color: "var(--text-primary)" }}>
                            Emotion Distribution
                        </h3>
                        {emotion_distribution && Object.values(emotion_distribution).some((v: any) => v > 0) ? (
                            <EmotionDonutChart emotionFrequency={emotion_distribution} />
                        ) : (
                            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", padding: "20px 0" }}>No emotional data recorded yet.</p>
                        )}
                    </div>

                    {/* Trends */}
                    <div className="bento-item glass-card" style={{ padding: 24 }}>
                        <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, color: "var(--text-primary)" }}>
                            Observed Shifts
                        </h3>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {trends.map((trend: any, i: number) => (
                                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "12px", background: "var(--bg-secondary)", borderRadius: "var(--radius)" }}>
                                    {trend.direction === "rising" ? (
                                        <TrendingUp size={16} color="var(--amber)" style={{ marginTop: 2, flexShrink: 0 }} />
                                    ) : trend.direction === "falling" ? (
                                        <TrendingDown size={16} color="var(--teal)" style={{ marginTop: 2, flexShrink: 0 }} />
                                    ) : (
                                        <Minus size={16} color="var(--text-muted)" style={{ marginTop: 2, flexShrink: 0 }} />
                                    )}
                                    <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                                        {trend.description}
                                    </p>
                                </div>
                            ))}
                            {trends.length === 0 && <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>No clear shifts detected in this period.</p>}
                        </div>
                    </div>

                    {/* Behavioral Patterns */}
                    <div className="bento-item bento-large glass-card" style={{ padding: 24 }}>
                        <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, color: "var(--text-primary)" }}>
                            Language & Behavioral Signals
                        </h3>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {patterns.map((signal: string, i: number) => (
                                <div key={i} style={{ padding: "12px 16px", background: "var(--bg-secondary)", borderLeft: "3px solid var(--accent)", borderRadius: "var(--radius)", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                                    {signal}
                                </div>
                            ))}
                            {patterns.length === 0 && <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>No critical behavioral signals detected.</p>}
                        </div>
                    </div>
                    {/* AI Mood Context */}
                    <div className="bento-item bento-large glass-card" style={{ padding: 24 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                            <Brain size={20} color="var(--accent)" />
                            <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)", margin: 0 }}>
                                AI Mood Context <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 400 }}>(Anonymized)</span>
                            </h3>
                            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4, fontSize: "0.75rem", color: "#34d399" }}>
                                <Lock size={12} /> Processed locally
                            </div>
                        </div>
                        {ai_mood_reasons && Object.keys(ai_mood_reasons).length > 0 ? (
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
                                {Object.entries(ai_mood_reasons).map(([emotion, domains]: [string, any]) => (
                                    <div key={emotion} style={{
                                        padding: "16px 20px",
                                        background: "var(--bg-secondary)",
                                        borderRadius: "var(--radius)",
                                        borderLeft: `3px solid ${EMOTION_COLORS[emotion] || 'var(--accent)'}`,
                                    }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                                            <span style={{ fontSize: "1.3rem" }}>{EMOTION_EMOJI[emotion] || "🔵"}</span>
                                            <span style={{ fontSize: "0.95rem", fontWeight: 600, color: EMOTION_COLORS[emotion] || "var(--text-primary)", textTransform: "capitalize" }}>
                                                {EMOTION_LABELS[emotion] || emotion}
                                            </span>
                                        </div>
                                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                                            {(domains as string[]).map((domain: string) => (
                                                <span key={domain} style={{
                                                    padding: "4px 12px",
                                                    background: "rgba(139, 92, 246, 0.12)",
                                                    color: "var(--text-secondary)",
                                                    borderRadius: 20,
                                                    fontSize: "0.82rem",
                                                    border: "1px solid rgba(139, 92, 246, 0.2)",
                                                }}>
                                                    {domain}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                                Not enough data yet. AI mood reasons will appear after the user logs more journal entries.
                            </p>
                        )}
                        <p style={{ marginTop: 16, fontSize: "0.78rem", color: "var(--text-muted)", fontStyle: "italic", lineHeight: 1.5 }}>
                            These themes were inferred locally by our AI from journal patterns. No raw text is shared. This is not a clinical assessment.
                        </p>
                    </div>
                </div>

                <footer style={{ marginTop: 60, textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem", padding: "20px 0", borderTop: "1px solid var(--border-color)" }}>
                    <p>Powered by <strong style={{ color: "var(--text-primary)" }}>Silent Spiral</strong>.</p>
                    <p style={{ marginTop: 8, opacity: 0.8 }}>This data is derived automatically from user journals. It is not a clinical assessment.</p>
                </footer>
            </div>
        </div>
    );
}
