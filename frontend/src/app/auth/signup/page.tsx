"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { Feather, Mail, Lock, User, AlertCircle } from "lucide-react";

export default function SignUpPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [displayName, setDisplayName] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await register(email, password, displayName || undefined);
            router.push("/journal");
        } catch (err: any) {
            setError(err.message || "Failed to create account");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 24,
                position: "relative",
                overflow: "hidden",
            }}
        >
            {/* Background orb */}
            <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.4] }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                style={{
                    position: "absolute",
                    top: "25%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: 450,
                    height: 450,
                    borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(45,212,191,0.08) 0%, rgba(139,92,246,0.05) 50%, transparent 70%)",
                    pointerEvents: "none",
                    filter: "blur(60px)",
                }}
            />

            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="glass-card"
                style={{ width: "100%", maxWidth: 420, padding: "40px 36px", position: "relative", zIndex: 1 }}
            >
                <div style={{ textAlign: "center", marginBottom: 32 }}>
                    <Link href="/" style={{ textDecoration: "none" }}>
                        <motion.div
                            whileHover={{ rotate: -15, scale: 1.1 }}
                            transition={{ type: "spring", stiffness: 300 }}
                            style={{
                                width: 52,
                                height: 52,
                                borderRadius: "50%",
                                background: "var(--gradient-primary)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                margin: "0 auto 16px",
                                boxShadow: "0 0 30px rgba(139, 92, 246, 0.3)",
                            }}
                        >
                            <Feather size={24} color="#fff" />
                        </motion.div>
                    </Link>
                    <motion.h1
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15, duration: 0.5 }}
                        style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 4 }}
                    >
                        Begin your journey
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.25, duration: 0.5 }}
                        style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}
                    >
                        Create a free account to start journaling
                    </motion.p>
                </div>

                <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                            animate={{ opacity: 1, height: "auto", marginBottom: 20 }}
                            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                            style={{
                                background: "rgba(248, 113, 113, 0.1)",
                                border: "1px solid rgba(248, 113, 113, 0.3)",
                                borderRadius: "var(--radius)",
                                padding: "10px 14px",
                                fontSize: "0.85rem",
                                color: "#f87171",
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                overflow: "hidden",
                            }}
                        >
                            <AlertCircle size={16} />
                            {error}
                        </motion.div>
                    )}
                </AnimatePresence>

                <motion.form
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                    onSubmit={handleSubmit}
                    style={{ display: "flex", flexDirection: "column", gap: 16 }}
                >
                    <div>
                        <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: 6 }}>
                            Display Name (optional)
                        </label>
                        <div style={{ position: "relative" }}>
                            <User size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                            <input type="text" className="input-field" placeholder="How should we call you?" value={displayName} onChange={(e) => setDisplayName(e.target.value)} style={{ paddingLeft: 40 }} />
                        </div>
                    </div>
                    <div>
                        <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: 6 }}>
                            Email
                        </label>
                        <div style={{ position: "relative" }}>
                            <Mail size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                            <input type="email" className="input-field" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ paddingLeft: 40 }} />
                        </div>
                    </div>
                    <div>
                        <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: 6 }}>
                            Password
                        </label>
                        <div style={{ position: "relative" }}>
                            <Lock size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                            <input type="password" className="input-field" placeholder="At least 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} style={{ paddingLeft: 40 }} />
                        </div>
                    </div>
                    <motion.button
                        type="submit"
                        className="btn-primary"
                        disabled={loading}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        style={{ justifyContent: "center", marginTop: 8, opacity: loading ? 0.7 : 1 }}
                    >
                        {loading ? "Creating account..." : "Create Account"}
                    </motion.button>
                </motion.form>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                    style={{ textAlign: "center", marginTop: 24, fontSize: "0.85rem", color: "var(--text-secondary)" }}
                >
                    Already have an account?{" "}
                    <Link href="/auth/signin" style={{ color: "var(--accent-light)", textDecoration: "none" }}>
                        Sign in
                    </Link>
                </motion.p>
            </motion.div>
        </div>
    );
}
