"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import Sidebar from "@/components/Sidebar";
import { therapist } from "@/lib/api";
import {
    User,
    Mail,
    Crown,
    Shield,
    Trash2,
    LogOut,
    Download,
    Eye,
    EyeOff,
    Sparkles,
    Activity,
    AlertTriangle,
    Link,
    Copy,
    Pencil,
    Check,
    X,
} from "lucide-react";

export default function SettingsPage() {
    const { user, updateProfile, deleteAccount, exportData, logout, loading: authLoading } = useAuth();
    const router = useRouter();
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deleteInput, setDeleteInput] = useState("");
    const [exporting, setExporting] = useState(false);

    // Display name editing
    const [editingName, setEditingName] = useState(false);
    const [displayNameInput, setDisplayNameInput] = useState(user?.display_name || "");

    // Therapist Sharing state
    const [sharingActive, setSharingActive] = useState(false);
    const [shareToken, setShareToken] = useState<string | null>(null);
    const [loadingShare, setLoadingShare] = useState(false);

    // Fetch initial sharing status
    useEffect(() => {
        const fetchStatus = async () => {
            const token = localStorage.getItem("token");
            if (token) {
                try {
                    const res = await therapist.getStatus(token);
                    setSharingActive(res.is_sharing_active);
                    setShareToken(res.share_token);
                } catch (e) {
                    console.error("Failed to fetch sharing status", e);
                }
            }
        };
        fetchStatus();
    }, []);

    if (authLoading) {
        return (
            <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div className="loading-spinner" />
            </div>
        );
    }
    if (!user) {
        router.push("/auth/signin");
        return null;
    }

    // Handle mock Stripe success redirect
    if (typeof window !== "undefined") {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get("mock_success") === "true" && !message) {
            setMessage({ type: "success", text: "Successfully upgraded to Premium PRO! (Mock Dev Mode)" });
            window.history.replaceState({}, "", "/settings");
        }
    }

    const handleToggle = async (field: "wants_advice" | "emotion_detection_enabled", value: boolean) => {
        setSaving(true);
        try {
            await updateProfile({ [field]: value });
            setMessage({ type: "success", text: "Settings updated." });
        } catch (err: any) {
            setMessage({ type: "error", text: err.message });
        }
        setSaving(false);
        setTimeout(() => setMessage(null), 3000);
    };

    const handleToggleSharing = async (active: boolean) => {
        setLoadingShare(true);
        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("No token");
            const res = await therapist.generateLink(token, active);
            setSharingActive(res.is_sharing_active);
            setShareToken(res.share_token);
            setMessage({ type: "success", text: active ? "Sharing link generated." : "Sharing disabled." });
        } catch (err: any) {
            setMessage({ type: "error", text: "Failed to update sharing settings." });
        }
        setLoadingShare(false);
        setTimeout(() => setMessage(null), 3000);
    };

    const handleCopyLink = () => {
        if (!shareToken) return;
        const url = `${window.location.origin}/clinician/${shareToken}`;
        navigator.clipboard.writeText(url);
        setMessage({ type: "success", text: "Link copied to clipboard!" });
        setTimeout(() => setMessage(null), 3000);
    };

    const handleExport = async () => {
        setExporting(true);
        try {
            const data = await exportData();
            // Download as JSON file
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `silent-spiral-export-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
            setMessage({ type: "success", text: "Your data has been exported." });
        } catch (err: any) {
            setMessage({ type: "error", text: err.message });
        }
        setExporting(false);
    };

    const handleDeleteAccount = async () => {
        if (deleteInput !== "DELETE") return;
        try {
            await deleteAccount();
            router.push("/auth/signin");
        } catch (err: any) {
            setMessage({ type: "error", text: err.message });
        }
    };

    return (
        <div className="app-layout">
            <Sidebar />
            <div className="app-main page-container">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="page-header"
                >
                    <h1 className="page-title">Settings</h1>
                    <p className="page-subtitle">Manage your preferences and data</p>
                </motion.div>

                {message && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{
                            padding: "12px 16px",
                            borderRadius: 10,
                            marginBottom: 20,
                            background: message.type === "success" ? "rgba(52,211,153,0.08)" : "rgba(248,113,113,0.08)",
                            border: `1px solid ${message.type === "success" ? "rgba(52,211,153,0.2)" : "rgba(248,113,113,0.2)"}`,
                            color: message.type === "success" ? "#34d399" : "#f87171",
                            fontSize: "0.88rem",
                        }}
                    >
                        {message.text}
                    </motion.div>
                )}

                <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 640 }}>
                    {/* Account Info */}
                    <div className="glass-card" style={{ padding: 24 }}>
                        <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                            <User size={18} /> Account
                        </h3>
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            {/* Display Name */}
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <User size={16} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                                {editingName ? (
                                    <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
                                        <input
                                            type="text"
                                            value={displayNameInput}
                                            onChange={(e) => setDisplayNameInput(e.target.value)}
                                            placeholder="Your display name"
                                            autoFocus
                                            style={{
                                                flex: 1,
                                                padding: "6px 10px",
                                                borderRadius: 6,
                                                border: "1px solid var(--border)",
                                                background: "rgba(0,0,0,0.2)",
                                                color: "var(--text-primary)",
                                                fontSize: "0.88rem",
                                                outline: "none",
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") {
                                                    updateProfile({ display_name: displayNameInput });
                                                    setEditingName(false);
                                                    setMessage({ type: "success", text: "Display name updated." });
                                                    setTimeout(() => setMessage(null), 3000);
                                                }
                                                if (e.key === "Escape") {
                                                    setEditingName(false);
                                                    setDisplayNameInput(user?.display_name || "");
                                                }
                                            }}
                                        />
                                        <button
                                            onClick={() => {
                                                updateProfile({ display_name: displayNameInput });
                                                setEditingName(false);
                                                setMessage({ type: "success", text: "Display name updated." });
                                                setTimeout(() => setMessage(null), 3000);
                                            }}
                                            style={{ background: "transparent", border: "none", cursor: "pointer", color: "#34d399", padding: 4 }}
                                            title="Save"
                                        >
                                            <Check size={16} />
                                        </button>
                                        <button
                                            onClick={() => { setEditingName(false); setDisplayNameInput(user?.display_name || ""); }}
                                            style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4 }}
                                            title="Cancel"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                ) : (
                                    <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
                                        <span style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
                                            {user.display_name || "No display name set"}
                                        </span>
                                        <button
                                            onClick={() => setEditingName(true)}
                                            style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--accent-light)", padding: 4 }}
                                            title="Edit display name"
                                        >
                                            <Pencil size={14} />
                                        </button>
                                    </div>
                                )}
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <Mail size={16} style={{ color: "var(--text-muted)" }} />
                                <span style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>{user.email}</span>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <Crown size={16} style={{ color: user.tier === "premium" ? "#fbbf24" : "var(--text-muted)" }} />
                                <span style={{ fontSize: "0.88rem", color: "var(--text-secondary)", textTransform: "capitalize" }}>
                                    {user.tier} tier
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Subscription & Billing */}
                    <div className="glass-card" style={{ padding: 24 }}>
                        <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                            <Crown size={18} /> Subscription & Billing
                        </h3>
                        <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 16, lineHeight: 1.6 }}>
                            {user.tier === "premium"
                                ? "You are currently subscribed to Premium PRO. You have access to all advanced features."
                                : "Upgrade to Premium PRO to unlock monthly trends, data exports, and more."}
                        </p>
                        {user.tier !== "premium" ? (
                            <button
                                onClick={() => router.push("/pricing")}
                                className="btn-primary"
                                style={{ width: "100%", justifyContent: "center" }}
                            >
                                Upgrade to Premium
                            </button>
                        ) : (
                            <button
                                onClick={() => alert("Stripe Customer Portal integration coming soon.")}
                                className="btn-secondary"
                                style={{ width: "100%", justifyContent: "center" }}
                            >
                                Manage Subscription
                            </button>
                        )}
                    </div>

                    {/* Reflection Preferences */}
                    <div className="glass-card" style={{ padding: 24 }}>
                        <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                            <Sparkles size={18} /> Reflection Preferences
                        </h3>

                        {/* Reflection Summaries Toggle */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                            <div>
                                <p style={{ fontSize: "0.88rem", fontWeight: 500, color: "var(--text-primary)", marginBottom: 2 }}>
                                    Reflection Summaries
                                </p>
                                <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
                                    Show observational reflections about your writing patterns. This is not a diagnosis or assessment.
                                </p>
                            </div>
                            <button
                                onClick={() => handleToggle("wants_advice", !user.wants_advice)}
                                disabled={saving}
                                style={{
                                    width: 44,
                                    height: 24,
                                    borderRadius: 12,
                                    border: "none",
                                    background: user.wants_advice ? "var(--accent)" : "var(--bg-tertiary)",
                                    cursor: "pointer",
                                    position: "relative",
                                    transition: "background 0.2s",
                                    flexShrink: 0,
                                }}
                            >
                                <div
                                    style={{
                                        width: 18,
                                        height: 18,
                                        borderRadius: "50%",
                                        background: "#fff",
                                        position: "absolute",
                                        top: 3,
                                        left: user.wants_advice ? 23 : 3,
                                        transition: "left 0.2s",
                                    }}
                                />
                            </button>
                        </div>

                        {/* Emotion Detection Toggle */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <div>
                                <p style={{ fontSize: "0.88rem", fontWeight: 500, color: "var(--text-primary)", marginBottom: 2 }}>
                                    Emotion Awareness
                                </p>
                                <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
                                    Detect emotional tone from your journal entries. Results are approximate and may not reflect your actual feelings.
                                </p>
                            </div>
                            <button
                                onClick={() => handleToggle("emotion_detection_enabled", !user.emotion_detection_enabled)}
                                disabled={saving}
                                style={{
                                    width: 44,
                                    height: 24,
                                    borderRadius: 12,
                                    border: "none",
                                    background: user.emotion_detection_enabled ? "var(--accent)" : "var(--bg-tertiary)",
                                    cursor: "pointer",
                                    position: "relative",
                                    transition: "background 0.2s",
                                    flexShrink: 0,
                                }}
                            >
                                <div
                                    style={{
                                        width: 18,
                                        height: 18,
                                        borderRadius: "50%",
                                        background: "#fff",
                                        position: "absolute",
                                        top: 3,
                                        left: user.emotion_detection_enabled ? 23 : 3,
                                        transition: "left 0.2s",
                                    }}
                                />
                            </button>
                        </div>
                    </div>

                    {/* Clinician Sharing */}
                    <div className="glass-card" style={{ padding: 24, border: "1px solid rgba(139, 92, 246, 0.2)" }}>
                        <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                            <Link size={18} style={{ color: "var(--accent)" }} /> Clinician Connect
                        </h3>
                        <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 16, lineHeight: 1.6 }}>
                            Securely share a read-only view of your emotional trends and activity map with your therapist.
                            <strong> We will never share the raw text of your journal entries.</strong>
                        </p>

                        {!sharingActive ? (
                            <button
                                onClick={() => handleToggleSharing(true)}
                                disabled={loadingShare}
                                className="btn-primary"
                                style={{ width: "100%", justifyContent: "center", background: "var(--accent)" }}
                            >
                                {loadingShare ? "Generating..." : "Generate Secure Link"}
                            </button>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                                <div style={{
                                    padding: "12px",
                                    background: "rgba(0,0,0,0.2)",
                                    borderRadius: 8,
                                    border: "1px solid rgba(255,255,255,0.05)",
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center"
                                }}>
                                    <span style={{ fontSize: "0.85rem", color: "var(--text-primary)", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                        {window.location.origin}/clinician/{shareToken}
                                    </span>
                                    <button
                                        onClick={handleCopyLink}
                                        style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--accent)", padding: 4 }}
                                        title="Copy Link"
                                    >
                                        <Copy size={16} />
                                    </button>
                                </div>
                                <button
                                    onClick={() => handleToggleSharing(false)}
                                    disabled={loadingShare}
                                    className="btn-secondary"
                                    style={{ width: "100%", justifyContent: "center" }}
                                >
                                    {loadingShare ? "Revoking..." : "Revoke Access"}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Privacy & Data */}
                    <div className="glass-card" style={{ padding: 24 }}>
                        <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                            <Shield size={18} /> Privacy & Data
                        </h3>
                        <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 16, lineHeight: 1.6 }}>
                            Your journal entries and emotional data are stored on your device (or our servers if syncing is enabled).
                            You own all your data and can export or delete it at any time.
                        </p>

                        <button
                            onClick={handleExport}
                            disabled={exporting}
                            className="btn-secondary"
                            style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", justifyContent: "center" }}
                        >
                            <Download size={16} />
                            {exporting ? "Exporting..." : "Export My Data (JSON)"}
                        </button>
                    </div>

                    {/* Danger Zone */}
                    <div className="glass-card" style={{ padding: 24, border: "1px solid rgba(248,113,113,0.15)" }}>
                        <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "#f87171", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                            <AlertTriangle size={18} /> Danger Zone
                        </h3>

                        <button
                            onClick={logout}
                            className="btn-secondary"
                            style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, width: "100%", justifyContent: "center" }}
                        >
                            <LogOut size={16} /> Sign Out
                        </button>

                        {!showDeleteConfirm ? (
                            <button
                                onClick={() => setShowDeleteConfirm(true)}
                                style={{
                                    width: "100%",
                                    padding: "10px 16px",
                                    borderRadius: 8,
                                    border: "1px solid rgba(248,113,113,0.3)",
                                    background: "rgba(248,113,113,0.06)",
                                    color: "#f87171",
                                    cursor: "pointer",
                                    fontSize: "0.88rem",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: 8,
                                }}
                            >
                                <Trash2 size={16} /> Delete My Account
                            </button>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                style={{
                                    padding: 16,
                                    borderRadius: 10,
                                    background: "rgba(248,113,113,0.06)",
                                    border: "1px solid rgba(248,113,113,0.2)",
                                }}
                            >
                                <p style={{ fontSize: "0.85rem", color: "#f87171", marginBottom: 12, lineHeight: 1.6 }}>
                                    ⚠️ This will <strong>permanently delete</strong> your account and all associated data (journal entries, emotion records, and settings).
                                    This action is <strong>irreversible</strong>.
                                </p>
                                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 8 }}>
                                    Type <strong>DELETE</strong> to confirm:
                                </p>
                                <input
                                    type="text"
                                    value={deleteInput}
                                    onChange={(e) => setDeleteInput(e.target.value)}
                                    placeholder="Type DELETE"
                                    style={{
                                        width: "100%",
                                        padding: "8px 12px",
                                        borderRadius: 6,
                                        border: "1px solid rgba(248,113,113,0.3)",
                                        background: "rgba(0,0,0,0.2)",
                                        color: "var(--text-primary)",
                                        marginBottom: 12,
                                        fontSize: "0.88rem",
                                    }}
                                />
                                <div style={{ display: "flex", gap: 8 }}>
                                    <button
                                        onClick={() => {
                                            setShowDeleteConfirm(false);
                                            setDeleteInput("");
                                        }}
                                        className="btn-secondary"
                                        style={{ flex: 1 }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleDeleteAccount}
                                        disabled={deleteInput !== "DELETE"}
                                        style={{
                                            flex: 1,
                                            padding: "8px 16px",
                                            borderRadius: 8,
                                            border: "none",
                                            background: deleteInput === "DELETE" ? "#ef4444" : "var(--bg-tertiary)",
                                            color: deleteInput === "DELETE" ? "#fff" : "var(--text-muted)",
                                            cursor: deleteInput === "DELETE" ? "pointer" : "not-allowed",
                                            fontSize: "0.88rem",
                                            fontWeight: 600,
                                        }}
                                    >
                                        Delete Permanently
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
