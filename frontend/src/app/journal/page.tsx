"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { journals, insights as insightsApi, JournalEntry, syncOfflineJournals, submitEmotionFeedback } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import Sidebar from "@/components/Sidebar";
import {
    Send, Lightbulb, Clock, Hash, Heart, ChevronDown, ChevronUp, Trash2, Activity, Play, Feather, BookOpen, Download, ThumbsUp, ThumbsDown, Search, Sparkles, Flame
} from "lucide-react";
import { VoiceRecorder } from "./_components/VoiceRecorder";
import { Player } from "@remotion/player";
import { EntryStory } from "@/remotion/EntryStory";
import CrisisSupportCard, { detectCrisisKeywords } from "@/components/CrisisSupportCard";

const EMOTION_COLORS: Record<string, string> = {
    joy: "var(--amber)",
    sadness: "var(--indigo)",
    anger: "var(--rose)",
    fear: "var(--violet)",
    surprise: "var(--emerald)",
    disgust: "var(--gray-500)",
    neutral: "var(--text-muted)",
};

const EMOTION_LABELS: Record<string, string> = {
    joy: "Joy", sadness: "Sadness", anger: "Anger", fear: "Fear",
    surprise: "Surprise", disgust: "Disgust", neutral: "Neutral"
};

export default function JournalPage() {
    const { user, token, loading: authLoading } = useAuth();
    const router = useRouter();
    const [content, setContent] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [guidedQuestion, setGuidedQuestion] = useState<string | null>(null);
    const [isDeepQuestion, setIsDeepQuestion] = useState(false);
    const [showGuided, setShowGuided] = useState(false);
    const [entries, setEntries] = useState<JournalEntry[]>([]);
    const [loadingEntries, setLoadingEntries] = useState(true);
    const [expandedEntry, setExpandedEntry] = useState<number | null>(null);
    const [playingEntry, setPlayingEntry] = useState<number | null>(null);
    const [isOffline, setIsOffline] = useState(false);
    const [exportingVideo, setExportingVideo] = useState<number | null>(null);
    const [tokenCache, setTokenCache] = useState<string | null>(null);
    const [feedbackState, setFeedbackState] = useState<Record<number, "accurate" | "inaccurate" | null>>({});
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (!authLoading && !user) router.push("/auth/signin");
        const t = localStorage.getItem("token");
        if (t) setTokenCache(t);
    }, [user, authLoading, router]);

    const handleFeedback = async (entryId: number, isAccurate: boolean) => {
        if (!tokenCache) return;
        setFeedbackState(prev => ({ ...prev, [entryId]: isAccurate ? "accurate" : "inaccurate" }));
        try {
            await submitEmotionFeedback(tokenCache, entryId, isAccurate);
        } catch (e) {
            console.error("Failed to submit feedback", e);
        }
    };

    useEffect(() => {
        if (!authLoading && user) {
            fetchEntries();
        }
    }, [authLoading, user]);

    useEffect(() => {
        // Automatically fetch guided question on load
        fetchGuidedQuestion();

        // Handle offline/online state
        if (typeof window !== "undefined") {
            setIsOffline(!navigator.onLine);

            const handleOnline = async () => {
                setIsOffline(false);
                if (token) {
                    await syncOfflineJournals(token);
                    fetchEntries();
                }
            };
            const handleOffline = () => setIsOffline(true);

            window.addEventListener("online", handleOnline);
            window.addEventListener("offline", handleOffline);

            return () => {
                window.removeEventListener("online", handleOnline);
                window.removeEventListener("offline", handleOffline);
            };
        }
    }, [token]);

    const fetchEntries = async () => {
        if (!token) return;
        setLoadingEntries(true);
        try {
            const data = await journals.list(token);
            setEntries(data);
        } catch { /* ignore */ }
        setLoadingEntries(false);
    };

    const fetchGuidedQuestion = async () => {
        try {
            const res = await insightsApi.guidedQuestion();
            setGuidedQuestion(res.question);
            setIsDeepQuestion(res.is_deep);
            setShowGuided(true);
        } catch {
            setGuidedQuestion("What is something you learned about yourself this week?");
            setIsDeepQuestion(false);
            setShowGuided(true);
        }
    };

    const handleSubmit = async () => {
        if (!content.trim() || !token) return;
        setSubmitting(true);
        try {
            await journals.create(token, content, showGuided && guidedQuestion ? guidedQuestion : undefined);
            setContent("");
            // Re-fetch to show new entry with fresh emotion analysis
            await fetchEntries();
            setExpandedEntry(null);
        } catch { /* ignore */ }
        setSubmitting(false);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Delete this entry?") || !token) return;
        try {
            await journals.delete(token, id);
            setEntries(entries.filter((e) => e.id !== id));
            if (expandedEntry === id) setExpandedEntry(null);
        } catch { /* ignore */ }
    };

    const handleExportVideo = async (entry: JournalEntry) => {
        if (user?.tier !== "premium") {
            alert("Video export is a Premium feature.");
            return;
        }
        setExportingVideo(entry.id);
        try {
            const res = await fetch("/api/render-story", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    date: entry.created_at,
                    content: entry.content,
                    dominantEmotion: entry.emotion?.dominant_emotion || "neutral",
                    intensity: entry.emotion?.intensity || 0,
                })
            });
            if (!res.ok) {
                const errJson = await res.json().catch(() => ({}));
                throw new Error(errJson.error || "Video export failed");
            }

            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `silent-spiral-story.mp4`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (err: any) {
            console.error(err);
            alert(`Failed to export video: ${err.message}`);
        } finally {
            setExportingVideo(null);
        }
    };

    if (authLoading) {
        return (
            <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div className="loading-spinner" />
            </div>
        );
    }
    if (!user) return null;

    const activeEntry = entries.find(e => e.id === expandedEntry);

    return (
        <div className="app-layout">
            <Sidebar />
            <div className="app-main page-container" style={{ padding: "24px 32px" }}>
                <div className="journal-split-layout">
                    {/* LEFT PANE: List of Entries */}
                    <div className="journal-list-pane">
                        <div style={{ marginBottom: 20, paddingBottom: 16, borderBottom: "1px solid var(--border)", position: "sticky", top: 0, background: "var(--bg-primary)", zIndex: 10 }}>
                            <h1 className="page-title" style={{ fontSize: "1.6rem" }}>Journal</h1>
                            <p className="page-subtitle" style={{ fontSize: "0.9rem" }}>Your reflection history</p>
                            <button
                                onClick={() => setExpandedEntry(null)}
                                className="btn-primary"
                                style={{ width: "100%", marginTop: 16, padding: "10px", justifyContent: "center" }}
                            >
                                <Feather size={16} style={{ marginRight: 6 }} /> New Entry
                            </button>

                            {/* Stats bar */}
                            {entries.length > 0 && (
                                <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                                    <div style={{ flex: 1, padding: "8px 12px", background: "var(--bg-secondary)", borderRadius: 8, textAlign: "center" }}>
                                        <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)" }}>{entries.length}</div>
                                        <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Entries</div>
                                    </div>
                                    <div style={{ flex: 1, padding: "8px 12px", background: "var(--bg-secondary)", borderRadius: 8, textAlign: "center" }}>
                                        <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--accent-light)" }}>
                                            {entries.reduce((sum, e) => sum + (e.word_count || 0), 0).toLocaleString()}
                                        </div>
                                        <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Words</div>
                                    </div>
                                </div>
                            )}

                            {/* Search */}
                            {entries.length > 3 && (
                                <div style={{ position: "relative", marginTop: 12 }}>
                                    <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                                    <input
                                        type="text"
                                        placeholder="Search entries..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        style={{
                                            width: "100%",
                                            padding: "8px 12px 8px 32px",
                                            borderRadius: 8,
                                            border: "1px solid var(--border)",
                                            background: "rgba(0,0,0,0.2)",
                                            color: "var(--text-primary)",
                                            fontSize: "0.82rem",
                                            outline: "none",
                                        }}
                                    />
                                </div>
                            )}
                        </div>

                        {loadingEntries ? (
                            <div style={{ display: "flex", justifyContent: "center", padding: 40 }}>
                                <div className="loading-spinner" />
                            </div>
                        ) : entries.length === 0 ? (
                            <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>
                                <BookOpen size={24} style={{ margin: "0 auto 12px", opacity: 0.5 }} />
                                <p style={{ fontSize: "0.9rem" }}>No entries yet.</p>
                            </div>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingBottom: 40 }}>
                                {entries
                                    .filter((e) => !searchQuery || e.content.toLowerCase().includes(searchQuery.toLowerCase()))
                                    .map((entry) => {
                                        const isExpanded = expandedEntry === entry.id;
                                        const emotion = entry.emotion?.dominant_emotion;
                                        const emotionColor = emotion ? EMOTION_COLORS[emotion] || "var(--border-color)" : "var(--border-color)";

                                        return (
                                            <motion.div
                                                key={entry.id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                onClick={() => setExpandedEntry(entry.id)}
                                                style={{
                                                    padding: 16,
                                                    borderRadius: "var(--radius-lg)",
                                                    background: isExpanded ? "var(--bg-card-hover)" : "var(--bg-card)",
                                                    borderTop: `1px solid ${isExpanded ? "var(--border-glow)" : "var(--border)"}`,
                                                    borderRight: `1px solid ${isExpanded ? "var(--border-glow)" : "var(--border)"}`,
                                                    borderBottom: `1px solid ${isExpanded ? "var(--border-glow)" : "var(--border)"}`,
                                                    borderLeft: `4px solid ${emotionColor}`,
                                                    cursor: "pointer",
                                                    transition: "all 0.2s ease"
                                                }}
                                            >
                                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                                                    <span style={{ fontSize: "0.85rem", color: isExpanded ? "var(--text-primary)" : "var(--text-secondary)", fontWeight: 600 }}>
                                                        {new Date(entry.created_at).toLocaleDateString("en-US", { weekday: 'short', month: 'short', day: 'numeric' })}
                                                    </span>
                                                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                                                        {new Date(entry.created_at).toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }} className="font-serif">
                                                    {entry.content}
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                            </div>
                        )}
                    </div>

                    {/* RIGHT PANE: Editor or Detail View */}
                    <div className="journal-editor-pane">
                        <AnimatePresence mode="wait">
                            {expandedEntry && activeEntry ? (
                                // Detail View
                                <motion.div
                                    key={`detail-${activeEntry.id}`}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3 }}
                                    style={{ height: "100%", display: "flex", flexDirection: "column" }}
                                >
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexShrink: 0 }}>
                                        <div>
                                            <h2 style={{ fontSize: "1.4rem", fontWeight: 600, color: "var(--text-primary)" }}>
                                                {new Date(activeEntry.created_at).toLocaleDateString("en-US", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                            </h2>
                                            <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginTop: 4 }}>
                                                {new Date(activeEntry.created_at).toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' })} • {activeEntry.word_count} words
                                            </p>
                                        </div>
                                        <div style={{ display: "flex", gap: 12 }}>
                                            {user.tier === "premium" && (
                                                <button
                                                    onClick={() => handleExportVideo(activeEntry)}
                                                    disabled={exportingVideo === activeEntry.id}
                                                    className="btn-secondary"
                                                    style={{ fontSize: "0.85rem", padding: "8px 16px", color: "var(--indigo)" }}
                                                >
                                                    {exportingVideo === activeEntry.id ? (
                                                        <div className="w-4 h-4 mr-2 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                                                    ) : (
                                                        <Download size={14} style={{ marginRight: 6 }} />
                                                    )}
                                                    {exportingVideo === activeEntry.id ? "Rendering..." : "Export MP4"}
                                                </button>
                                            )}
                                            <button
                                                onClick={() => setPlayingEntry(playingEntry === activeEntry.id ? null : activeEntry.id)}
                                                className="btn-secondary"
                                                style={{ fontSize: "0.85rem", padding: "8px 16px" }}
                                            >
                                                <Play size={14} style={{ marginRight: 6 }} /> Play Story
                                            </button>
                                            <button
                                                onClick={() => handleDelete(activeEntry.id)}
                                                className="btn-secondary"
                                                style={{ color: "var(--rose)", borderColor: "var(--rose-dim)" }}
                                                title="Delete Entry"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    <div style={{ flex: 1, overflowY: "auto", paddingRight: 8, paddingBottom: 40 }}>
                                        {playingEntry === activeEntry.id && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                                                style={{ marginBottom: 24, borderRadius: 12, overflow: "hidden", border: "1px solid var(--border)", aspectRatio: "16/9", background: "#0d1117" }}
                                            >
                                                <Player
                                                    component={EntryStory}
                                                    inputProps={{
                                                        date: activeEntry.created_at,
                                                        content: activeEntry.content,
                                                        dominantEmotion: activeEntry.emotion?.dominant_emotion || "neutral",
                                                        intensity: activeEntry.emotion?.intensity || 0,
                                                    }}
                                                    durationInFrames={300}
                                                    compositionWidth={1920}
                                                    compositionHeight={1080}
                                                    fps={30}
                                                    controls
                                                    style={{ width: "100%", height: "100%" }}
                                                    autoPlay
                                                />
                                            </motion.div>
                                        )}

                                        <div className="glass-card font-serif" style={{ padding: 32, fontSize: "1.05rem", lineHeight: 1.8, color: "var(--text-primary)" }}>
                                            {activeEntry.guided_question && (
                                                <div style={{ padding: "12px 16px", background: "var(--bg-secondary)", borderRadius: 8, marginBottom: 24, fontSize: "0.9rem", color: "var(--text-muted)", borderLeft: "3px solid var(--accent)" }}>
                                                    <Lightbulb size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} color="var(--amber)" />
                                                    Prompt: {activeEntry.guided_question}
                                                </div>
                                            )}
                                            {activeEntry.content.split('\n').map((line, i) => (
                                                <p key={i} style={{ marginBottom: line.trim() === "" ? "1em" : "0" }}>
                                                    {line}
                                                </p>
                                            ))}
                                        </div>

                                        {activeEntry.crisis_support_shown && (
                                            <div style={{ marginTop: 24 }}>
                                                <CrisisSupportCard visible={true} />
                                            </div>
                                        )}

                                        {activeEntry.emotion && (
                                            <div style={{ marginTop: 24, padding: 20, background: "var(--bg-secondary)", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)" }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                                                    <Activity size={16} color="var(--accent)" />
                                                    <span style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: "0.95rem" }}>Emotional Insight</span>
                                                    <span style={{ fontSize: "0.7rem", color: "var(--accent-light)", background: "rgba(139, 92, 246, 0.12)", padding: "2px 8px", borderRadius: 10, fontWeight: 500 }}>✨ AI</span>
                                                </div>
                                                <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: 16 }}>{activeEntry.emotion.summary}</p>

                                                {activeEntry.emotion.dominant_emotion === "mixed" && activeEntry.emotion.caveats && activeEntry.emotion.caveats.length > 0 && (
                                                    <div style={{ padding: "12px", background: "rgba(255,255,255,0.03)", borderRadius: 8, marginBottom: 16, fontSize: "0.85rem", color: "var(--text-muted)", borderLeft: "2px solid var(--gray-500)" }}>
                                                        {activeEntry.emotion.caveats[0]}
                                                    </div>
                                                )}

                                                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                                                    {Object.entries(activeEntry.emotion.emotions)
                                                        .sort(([, a], [, b]) => b - a).slice(0, 4)
                                                        .map(([emoName, score]) => (
                                                            <div key={emoName} style={{ background: "var(--bg-card)", padding: "4px 12px", borderRadius: 16, fontSize: "0.8rem", color: EMOTION_COLORS[emoName] || "var(--text-muted)", display: "flex", alignItems: "center", gap: 6, border: "1px solid var(--border)" }}>
                                                                {EMOTION_LABELS[emoName] || emoName}
                                                                <span style={{ color: "var(--text-muted)" }}>{Math.round(score * 100)}%</span>
                                                            </div>
                                                        ))}
                                                </div>

                                                <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                                    <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>How accurate is this insight?</span>
                                                    <div style={{ display: "flex", gap: 8 }}>
                                                        <button
                                                            onClick={() => handleFeedback(activeEntry.id, true)}
                                                            className="btn-secondary"
                                                            style={{
                                                                padding: "6px 12px",
                                                                background: feedbackState[activeEntry.id] === "accurate" ? "rgba(52, 211, 153, 0.15)" : "transparent",
                                                                borderColor: feedbackState[activeEntry.id] === "accurate" ? "var(--teal)" : "var(--border)",
                                                                color: feedbackState[activeEntry.id] === "accurate" ? "var(--teal)" : "var(--text-secondary)"
                                                            }}
                                                        >
                                                            <ThumbsUp size={14} style={{ marginRight: 6 }} /> Yes
                                                        </button>
                                                        <button
                                                            onClick={() => handleFeedback(activeEntry.id, false)}
                                                            className="btn-secondary"
                                                            style={{
                                                                padding: "6px 12px",
                                                                background: feedbackState[activeEntry.id] === "inaccurate" ? "rgba(244, 63, 94, 0.15)" : "transparent",
                                                                borderColor: feedbackState[activeEntry.id] === "inaccurate" ? "var(--rose)" : "var(--border)",
                                                                color: feedbackState[activeEntry.id] === "inaccurate" ? "var(--rose)" : "var(--text-secondary)"
                                                            }}
                                                        >
                                                            <ThumbsDown size={14} style={{ marginRight: 6 }} /> No
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            ) : (
                                // Editor View
                                <motion.div
                                    key="editor"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3 }}
                                    style={{ height: "100%", display: "flex", flexDirection: "column" }}
                                >
                                    <h2 style={{ fontSize: "1.4rem", fontWeight: 600, marginBottom: 24, color: "var(--text-primary)", flexShrink: 0 }}>Write a New Entry</h2>

                                    {isOffline && (
                                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} style={{ marginBottom: 24, padding: "12px 16px", background: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.3)", borderRadius: 8, fontSize: "0.85rem", color: "var(--amber)", flexShrink: 0 }}>
                                            <strong>Offline Mode:</strong> Your entries will be saved locally and automatically synced when you reconnect.
                                        </motion.div>
                                    )}

                                    <div style={{ marginBottom: 24, padding: "12px 16px", background: "var(--bg-secondary)", borderRadius: 8, fontSize: "0.85rem", color: "var(--text-muted)", flexShrink: 0 }}>
                                        This space is for your personal reflection. Nothing here is a diagnosis or prescription.
                                    </div>

                                    <div style={{ marginBottom: 20, flexShrink: 0 }}>
                                        <AnimatePresence mode="wait">
                                            {showGuided && guidedQuestion ? (
                                                <motion.div
                                                    key="prompt"
                                                    initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                                                    className="glass-card" style={{ padding: "16px 20px", display: "flex", gap: 12, alignItems: "flex-start", borderLeft: "3px solid var(--amber)" }}
                                                >
                                                    <Lightbulb size={18} color="var(--amber)" style={{ marginTop: 2, flexShrink: 0 }} />
                                                    <div style={{ flex: 1 }}>
                                                        <p style={{ fontSize: "0.95rem", color: "var(--text-primary)", lineHeight: 1.6 }}>{guidedQuestion}</p>
                                                        {isDeepQuestion && (
                                                            <div style={{ marginTop: 8, fontSize: "0.75rem", color: "var(--rose-dim)" }}>
                                                                This prompt may surface heavy emotional content. Feel free to skip it.
                                                            </div>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            ) : (
                                                <motion.button key="btn" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={fetchGuidedQuestion} className="btn-secondary" style={{ width: "100%", justifyContent: "center" }}>
                                                    <Lightbulb size={16} color="var(--amber)" style={{ marginRight: 8 }} /> Get a guided reflection prompt
                                                </motion.button>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {detectCrisisKeywords(content) && <div style={{ marginBottom: 20 }}><CrisisSupportCard visible={true} /></div>}

                                    <div className="glass-card" style={{ flex: 1, display: "flex", flexDirection: "column", padding: 24, minHeight: 0 }}>
                                        <textarea
                                            className="journal-textarea font-serif"
                                            placeholder="Write freely... your thoughts are safe here."
                                            value={content}
                                            onChange={(e) => setContent(e.target.value)}
                                            style={{ flex: 1, border: "none", background: "transparent", padding: 0, minHeight: 0, boxShadow: "none", resize: "none" }}
                                        />
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, paddingTop: 16, borderTop: "1px solid var(--border)", flexShrink: 0 }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                                                <VoiceRecorder onTranscription={(text: string) => setContent((prev) => prev + " " + text)} />
                                                <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                                                    <Hash size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} />
                                                    {content.split(/\s+/).filter(Boolean).length} words
                                                </span>
                                            </div>
                                            <motion.button onClick={handleSubmit} className="btn-primary" disabled={!content.trim() || submitting} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} style={{ opacity: !content.trim() || submitting ? 0.5 : 1 }}>
                                                <Send size={16} /> {submitting ? "Saving..." : "Save Entry"}
                                            </motion.button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
}
