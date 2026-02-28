import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { insights, SemanticTheme } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { Network, Sparkles, BookOpen } from "lucide-react";

export function SemanticThemesCard() {
    const { user, token } = useAuth();
    const [themes, setThemes] = useState<SemanticTheme[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token && user?.tier === "premium") {
            setLoading(true);
            insights.semanticThemes(token)
                .then(res => setThemes(res.themes))
                .catch(console.error)
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [token, user]);

    if (!user || user.tier !== "premium") {
        return (
            <div className="bento-item bento-large glass-card" style={{ padding: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 200, textAlign: "center" }}>
                <Network size={32} color="var(--text-muted)" style={{ marginBottom: 16 }} />
                <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>Semantic Themes</h3>
                <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>Unlock ML-powered clustering to see deeper themes across your entries with Premium.</p>
            </div>
        );
    }

    return (
        <div className="bento-item bento-large glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 16, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 8 }}>
                <Sparkles size={16} color="var(--amber)" /> Repeated Themes
            </h3>

            {loading ? (
                <div style={{ display: "flex", justifyContent: "center", padding: 40 }}>
                    <div className="loading-spinner" />
                </div>
            ) : themes.length === 0 ? (
                <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
                    <BookOpen size={24} style={{ margin: "0 auto 12px", opacity: 0.5 }} />
                    <p style={{ fontSize: "0.9rem" }}>Not enough entries recently to find semantic clusters.</p>
                </div>
            ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
                    {themes.map((theme, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            style={{
                                padding: 16,
                                background: "var(--bg-secondary)",
                                borderRadius: "var(--radius-lg)",
                                border: "1px solid var(--border)",
                            }}
                        >
                            <p style={{ fontSize: "0.9rem", color: "var(--text-primary)", marginBottom: 12, lineHeight: 1.5, fontWeight: 500 }} className="font-serif">
                                "{theme.theme_name.split(" ").slice(0, 15).join(" ")}{theme.theme_name.split(" ").length > 15 ? "..." : ""}"
                            </p>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
                                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", background: "rgba(255,255,255,0.05)", padding: "4px 8px", borderRadius: 12 }}>
                                    {theme.entry_count} focused entries
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
