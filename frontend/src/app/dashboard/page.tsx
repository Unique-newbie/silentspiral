"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { insights, EmotionTrend, ReflectionSummaryResponse } from "@/lib/api";
import Sidebar from "@/components/Sidebar";
import { BarChart3, Calendar, Play, TrendingUp, TrendingDown, Minus, Activity, Flame, Brain, Sparkles, Settings } from "lucide-react";
import { ActivityMapResponse } from "@/lib/api";
import Link from "next/link";
import { Player } from "@remotion/player";
import { MoodRecap } from "@/remotion/MoodRecap";
import { EMOTION_COLORS, EMOTION_LABELS } from "@/lib/constants";
import { ActivityMap } from "./_components/ActivityMap";
import { OnThisDay } from "./_components/OnThisDay";
import { MicroDiary } from "./_components/MicroDiary";
import { EmotionDonutChart } from "./_components/EmotionDonutChart";
import { EmotionRadarChart } from "./_components/EmotionRadarChart";
import { EmotionTrendChart } from "./_components/EmotionTrendChart";
import { SemanticThemesCard } from "./_components/SemanticThemesCard";
import ReflectionSummaryCard from "./_components/ReflectionSummaryCard";
const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
    }),
};

export default function DashboardPage() {
    const { user, token, loading: authLoading } = useAuth();
    const router = useRouter();
    const [trends, setTrends] = useState<EmotionTrend | null>(null);
    const [period, setPeriod] = useState<"week" | "month">("week");
    const [loading, setLoading] = useState(true);
    const [reflectionData, setReflectionData] = useState<ReflectionSummaryResponse | null>(null);
    const [reflectionLoading, setReflectionLoading] = useState(false);
    const [streakData, setStreakData] = useState<ActivityMapResponse | null>(null);

    useEffect(() => {
        if (!authLoading && !user) router.push("/auth/signin");
    }, [authLoading, user, router]);

    const fetchTrends = () => {
        if (token) {
            setLoading(true);
            insights
                .trends(token, period)
                .then(setTrends)
                .catch(console.error)
                .finally(() => setLoading(false));
        }
    };

    useEffect(() => {
        fetchTrends();
    }, [token, period]);

    // Fetch streak data
    useEffect(() => {
        if (token) {
            insights.activityMap(token)
                .then(setStreakData)
                .catch(() => setStreakData(null));
        }
    }, [token]);

    // Always fetch reflection summary (show CTA if not opted in)
    useEffect(() => {
        if (token) {
            setReflectionLoading(true);
            insights.reflectionSummary(token)
                .then(setReflectionData)
                .catch(() => setReflectionData(null))
                .finally(() => setReflectionLoading(false));
        }
    }, [token]);

    if (authLoading) {
        return (
            <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div className="loading-spinner" />
            </div>
        );
    }
    if (!user) return null;

    const maxFreq = trends ? Math.max(...Object.values(trends.emotion_frequency), 1) : 1;

    return (
        <div className="app-layout">
            <Sidebar />
            <div className="app-main page-container">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="page-header"
                >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                        <div>
                            <h1 className="page-title">Insights Dashboard</h1>
                            <p className="page-subtitle">Patterns and reflections from your journal</p>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            {/* Streak badges */}
                            {streakData && streakData.current_streak > 0 && (
                                <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", background: "rgba(251, 146, 60, 0.12)", border: "1px solid rgba(251, 146, 60, 0.25)", borderRadius: 20, fontSize: "0.82rem", color: "#fb923c", fontWeight: 600 }}>
                                    <Flame size={14} />
                                    {streakData.current_streak} day streak
                                </div>
                            )}
                            {streakData && streakData.longest_streak > 1 && (
                                <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", background: "rgba(139, 92, 246, 0.1)", border: "1px solid rgba(139, 92, 246, 0.2)", borderRadius: 20, fontSize: "0.78rem", color: "var(--accent-light)", fontWeight: 500 }}>
                                    Best: {streakData.longest_streak}d
                                </div>
                            )}
                            <div style={{ display: "flex", gap: 4 }}>
                                {(["week", "month"] as const).map((p) => (
                                    <motion.button
                                        key={p}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setPeriod(p)}
                                        className={period === p ? "btn-primary" : "btn-secondary"}
                                        style={{ fontSize: "0.8rem", padding: "6px 14px", textTransform: "capitalize" }}
                                    >
                                        <Calendar size={13} style={{ marginRight: 4 }} />
                                        {p === "week" ? "7 Days" : "30 Days"}
                                    </motion.button>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="disclaimer-banner"
                    style={{ marginBottom: 24 }}
                >
                    These patterns are observations, not assessments. They reflect your written words only.
                </motion.div>

                {/* Micro-Diary Quick Check-In */}
                {token && (
                    <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible" style={{ marginBottom: 24 }}>
                        <MicroDiary token={token} onEntryCreated={fetchTrends} />
                    </motion.div>
                )}

                {loading ? (
                    <div style={{ textAlign: "center", padding: 60 }}>
                        <div className="loading-spinner" style={{ margin: "0 auto 16px" }} />
                        <p style={{ color: "var(--text-muted)" }}>Analyzing your patterns...</p>
                    </div>
                ) : !trends || trends.total_entries === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card"
                        style={{ padding: 60, textAlign: "center" }}
                    >
                        <BarChart3 size={40} color="var(--text-muted)" style={{ marginBottom: 16 }} />
                        <h3 style={{ color: "var(--text-secondary)", marginBottom: 8 }}>Not enough data yet</h3>
                        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                            Write a few journal entries and your emotional patterns will appear here.
                        </p>
                    </motion.div>
                ) : (
                    <div className="bento-grid">
                        {/* Summary Stats (Span 2) */}
                        <motion.div
                            custom={0}
                            variants={cardVariants}
                            initial="hidden"
                            animate="visible"
                            className="bento-item bento-large"
                        >
                            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, color: "var(--text-primary)" }}>
                                Overview
                            </h3>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 14 }}>
                                {[
                                    {
                                        label: "Total Entries",
                                        value: trends.total_entries,
                                        suffix: "",
                                        color: "var(--text-primary)",
                                    },
                                    {
                                        label: "Avg. Expression",
                                        value: trends.average_intensity.toFixed(1),
                                        suffix: "/10",
                                        color: "var(--accent-light)",
                                    },
                                    {
                                        label: "Most Frequent",
                                        value: EMOTION_LABELS[trends.dominant_emotion] || trends.dominant_emotion,
                                        suffix: "",
                                        color: EMOTION_COLORS[trends.dominant_emotion] || "var(--text-primary)",
                                        isText: true,
                                    },
                                ].map((stat, i) => (
                                    <div key={stat.label}>
                                        <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 4 }}>{stat.label}</p>
                                        <p
                                            style={{
                                                fontSize: stat.isText ? "1.3rem" : "1.8rem",
                                                fontWeight: 700,
                                                color: stat.color,
                                            }}
                                        >
                                            {stat.value}
                                            {stat.suffix && (
                                                <span style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginLeft: 4 }}>{stat.suffix}</span>
                                            )}
                                        </p>
                                    </div>
                                ))}
                            </div>
                            {trends.dominant_emotion === "mixed" && (
                                <div style={{ marginTop: 20, padding: "12px", background: "rgba(255,255,255,0.03)", borderRadius: 8, fontSize: "0.85rem", color: "var(--text-muted)", borderLeft: "2px solid var(--gray-500)", lineHeight: 1.5 }}>
                                    Your recent entries show a complex mix of feelings. This is normal and reflects a nuanced emotional landscape.
                                </div>
                            )}
                        </motion.div>

                        {/* Recent Activity Map */}
                        {token && (
                            <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible" className="bento-item">
                                <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, color: "var(--text-primary)" }}>
                                    Consistency
                                </h3>
                                <ActivityMap token={token} />
                            </motion.div>
                        )}

                        {/* Visual Recap Player (Span 2) */}
                        <motion.div
                            custom={2}
                            variants={cardVariants}
                            initial="hidden"
                            animate="visible"
                            className="bento-item bento-large"
                            style={{ padding: 24, paddingBottom: 16 }}
                        >
                            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 8 }}>
                                <Play size={16} /> Data Visualization Recap
                            </h3>
                            {Object.keys(trends.emotion_frequency).length > 0 ? (
                                <div style={{ borderRadius: 12, overflow: "hidden", aspectRatio: "16 / 9", background: "#0d1117", border: "1px solid var(--border-color)" }}>
                                    <Player
                                        component={MoodRecap}
                                        inputProps={{
                                            period: period,
                                            dominantEmotion: trends.dominant_emotion,
                                            averageIntensity: trends.average_intensity,
                                            emotionFrequency: trends.emotion_frequency,
                                            totalEntries: trends.total_entries
                                        }}
                                        durationInFrames={150}
                                        compositionWidth={1920}
                                        compositionHeight={1080}
                                        fps={30}
                                        controls
                                        style={{ width: "100%", height: "100%" }}
                                    />
                                </div>
                            ) : (
                                <div style={{ borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", padding: 40, background: "rgba(255,255,255,0.02)", border: "1px dashed var(--border-color)", color: "var(--text-muted)", fontSize: "0.95rem" }}>
                                    Not enough emotion data to generate a visual recap for this period.
                                </div>
                            )}
                        </motion.div>

                        {/* Emotion Distribution */}
                        <motion.div
                            custom={3}
                            variants={cardVariants}
                            initial="hidden"
                            animate="visible"
                            className="bento-item"
                        >
                            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 20, color: "var(--text-primary)" }}>
                                Emotion Distribution
                            </h3>
                            <EmotionDonutChart emotionFrequency={trends.emotion_frequency} />
                        </motion.div>

                        {/* Emotion Radar */}
                        <motion.div
                            custom={4}
                            variants={cardVariants}
                            initial="hidden"
                            animate="visible"
                            className="bento-item"
                        >
                            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, color: "var(--text-primary)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span>Emotional Balance</span>
                            </h3>
                            <div style={{ marginTop: -10 }}>
                                <EmotionRadarChart emotionFrequency={trends.emotion_frequency} />
                            </div>
                        </motion.div>

                        {/* Emotion Trend Line Chart (Span 2) */}
                        <motion.div
                            custom={4}
                            variants={cardVariants}
                            initial="hidden"
                            animate="visible"
                            className="bento-item bento-large"
                        >
                            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 20, color: "var(--text-primary)" }}>
                                Intensity Over Time
                            </h3>
                            <EmotionTrendChart timeline={trends.timeline || []} />
                        </motion.div>

                        {/* On This Day */}
                        {token && (
                            <motion.div custom={5} variants={cardVariants} initial="hidden" animate="visible" className="bento-item">
                                <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, color: "var(--text-primary)" }}>
                                    Flashback
                                </h3>
                                <OnThisDay token={token} />
                            </motion.div>
                        )}

                        {/* Trends — Always visible */}
                        <motion.div
                            custom={6}
                            variants={cardVariants}
                            initial="hidden"
                            animate="visible"
                            className="bento-item"
                        >
                            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 8 }}>
                                <Brain size={16} color="var(--accent-light)" />
                                Observed Patterns
                                <span style={{ fontSize: "0.7rem", color: "var(--accent-light)", background: "rgba(139, 92, 246, 0.12)", padding: "2px 8px", borderRadius: 10, fontWeight: 500 }}>AI</span>
                            </h3>
                            {trends.trends && trends.trends.length > 0 ? (
                                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                    {trends.trends.map((trend, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.5 + i * 0.08 }}
                                            style={{
                                                display: "flex",
                                                alignItems: "flex-start",
                                                gap: 10,
                                                padding: "12px 16px",
                                                background: "var(--bg-secondary)",
                                                borderRadius: "var(--radius)",
                                            }}
                                        >
                                            {trend.direction === "rising" ? (
                                                <TrendingUp size={18} color="var(--amber)" style={{ marginTop: 2, flexShrink: 0 }} />
                                            ) : trend.direction === "falling" ? (
                                                <TrendingDown size={18} color="var(--teal)" style={{ marginTop: 2, flexShrink: 0 }} />
                                            ) : (
                                                <Minus size={18} color="var(--text-muted)" style={{ marginTop: 2, flexShrink: 0 }} />
                                            )}
                                            <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                                                {trend.description}
                                            </p>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ padding: "24px 16px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.88rem", background: "var(--bg-secondary)", borderRadius: "var(--radius)", lineHeight: 1.6 }}>
                                    <TrendingUp size={24} style={{ marginBottom: 8, opacity: 0.4 }} />
                                    <p>Keep journaling — your emotional patterns will appear here as the AI detects trends.</p>
                                </div>
                            )}
                        </motion.div>

                        {/* Behavioral signals — Always visible */}
                        <motion.div
                            custom={7}
                            variants={cardVariants}
                            initial="hidden"
                            animate="visible"
                            className="bento-item bento-large"                        >
                            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 8 }}>
                                <Activity size={16} color="var(--amber)" />
                                Writing Pattern Observations
                                <span style={{ fontSize: "0.7rem", color: "var(--accent-light)", background: "rgba(139, 92, 246, 0.12)", padding: "2px 8px", borderRadius: 10, fontWeight: 500 }}>AI</span>
                            </h3>
                            {trends.behavioral_signals && trends.behavioral_signals.length > 0 ? (
                                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                                    {trends.behavioral_signals.map((signal, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.6 + i * 0.08 }}
                                            style={{
                                                padding: "10px 14px",
                                                background: "var(--bg-secondary)",
                                                borderRadius: "var(--radius)",
                                                borderLeft: "3px solid var(--amber)",
                                                fontSize: "0.88rem",
                                                color: "var(--text-secondary)",
                                            }}
                                        >
                                            {signal}
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ padding: "24px 16px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.88rem", background: "var(--bg-secondary)", borderRadius: "var(--radius)", lineHeight: 1.6 }}>
                                    <Activity size={24} style={{ marginBottom: 8, opacity: 0.4 }} />
                                    <p>Writing patterns (word count changes, journaling times) will appear here as you develop a routine.</p>
                                </div>
                            )}
                        </motion.div>

                        {/* Semantic Themes (AI Feature) */}
                        <motion.div
                            custom={8}
                            variants={cardVariants}
                            initial="hidden"
                            animate="visible"
                            className="bento-item bento-large"
                        >
                            <SemanticThemesCard />
                        </motion.div>

                        {/* Reflection Summary — shown for ALL users */}
                        {user.wants_advice ? (
                            <ReflectionSummaryCard data={reflectionData} loading={reflectionLoading} />
                        ) : (
                            <motion.div
                                custom={9}
                                variants={cardVariants}
                                initial="hidden"
                                animate="visible"
                                className="bento-item bento-large"
                            >
                                <div style={{ padding: 24, textAlign: "center" }}>
                                    <Sparkles size={28} color="var(--accent-light)" style={{ marginBottom: 12, opacity: 0.7 }} />
                                    <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                                        AI Reflection Summary
                                        <span style={{ fontSize: "0.7rem", color: "var(--accent-light)", background: "rgba(139, 92, 246, 0.12)", padding: "2px 8px", borderRadius: 10, fontWeight: 500 }}>AI</span>
                                    </h3>
                                    <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", lineHeight: 1.6, marginBottom: 16 }}>
                                        Get personalized observational reflections about your emotional patterns powered by local AI. Enable it in Settings.
                                    </p>
                                    <Link href="/settings">
                                        <motion.button
                                            whileHover={{ scale: 1.03 }}
                                            whileTap={{ scale: 0.97 }}
                                            className="btn-secondary"
                                            style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "0.85rem", padding: "10px 20px" }}
                                        >
                                            <Settings size={14} /> Enable in Settings
                                        </motion.button>
                                    </Link>
                                </div>
                            </motion.div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
