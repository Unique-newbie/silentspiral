"use client";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Feather, BookOpen, BarChart3, Sparkles, Settings, LogOut } from "lucide-react";

const NAV_ITEMS = [
    { href: "/journal", label: "Journal", icon: BookOpen },
    { href: "/dashboard", label: "Insights", icon: BarChart3 },
    { href: "/reflect", label: "Reflect", icon: Sparkles },
    { href: "/settings", label: "Settings", icon: Settings },
];

export default function AppNavbar() {
    const { user, logout } = useAuth();
    const pathname = usePathname();

    return (
        <motion.nav
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 28px",
                borderBottom: "1px solid var(--border)",
                background: "var(--bg-glass-strong)",
                backdropFilter: "blur(24px) saturate(1.3)",
                WebkitBackdropFilter: "blur(24px) saturate(1.3)",
                position: "sticky",
                top: 0,
                zIndex: 50,
            }}
        >
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <Link href="/journal" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 8 }}>
                    <motion.div
                        whileHover={{ rotate: 12, scale: 1.08 }}
                        transition={{ type: "spring", stiffness: 300, damping: 15 }}
                        style={{
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            background: "var(--gradient-primary)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "0 0 16px rgba(139, 92, 246, 0.25)",
                        }}
                    >
                        <Feather size={15} color="#fff" />
                    </motion.div>
                    <span style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-primary)" }}>
                        Silent Spiral
                    </span>
                </Link>

                <div style={{ display: "flex", gap: 4 }}>
                    {NAV_ITEMS.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                        const Icon = item.icon;
                        return (
                            <Link key={item.href} href={item.href} style={{ textDecoration: "none" }}>
                                <motion.div
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 6,
                                        padding: "8px 14px",
                                        borderRadius: "var(--radius)",
                                        fontSize: "0.85rem",
                                        fontWeight: 500,
                                        color: isActive ? "var(--accent-light)" : "var(--text-secondary)",
                                        background: isActive ? "var(--accent-dim)" : "transparent",
                                        transition: "color 0.2s, background 0.2s",
                                        position: "relative",
                                    }}
                                >
                                    <Icon size={16} />
                                    {item.label}
                                    {isActive && (
                                        <motion.div
                                            layoutId="nav-indicator"
                                            style={{
                                                position: "absolute",
                                                bottom: -15,
                                                left: "50%",
                                                transform: "translateX(-50%)",
                                                width: 20,
                                                height: 2,
                                                borderRadius: 1,
                                                background: "var(--accent)",
                                            }}
                                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                        />
                                    )}
                                </motion.div>
                            </Link>
                        );
                    })}
                </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                {user && (
                    <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                        {user.display_name || user.email}
                        {user.tier === "premium" && (
                            <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                style={{
                                    marginLeft: 8,
                                    padding: "2px 8px",
                                    borderRadius: 10,
                                    background: "var(--accent-dim)",
                                    color: "var(--accent-light)",
                                    fontSize: "0.7rem",
                                    fontWeight: 600,
                                    display: "inline-block",
                                }}
                            >
                                PRO
                            </motion.span>
                        )}
                    </span>
                )}
                {user && user.tier !== "premium" && (
                    <Link href="/pricing" style={{ textDecoration: "none" }}>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            style={{
                                background: "var(--gradient-primary)",
                                color: "#fff",
                                border: "none",
                                padding: "6px 14px",
                                borderRadius: "var(--radius)",
                                fontSize: "0.8rem",
                                fontWeight: 600,
                                cursor: "pointer",
                                boxShadow: "0 2px 8px rgba(139, 92, 246, 0.3)",
                            }}
                        >
                            Upgrade
                        </motion.button>
                    </Link>
                )}
                <motion.button
                    onClick={logout}
                    whileHover={{ scale: 1.1, color: "#f87171" }}
                    whileTap={{ scale: 0.9 }}
                    style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "var(--text-muted)",
                        padding: 6,
                        borderRadius: 8,
                        display: "flex",
                        alignItems: "center",
                        transition: "color 0.2s",
                    }}
                    title="Sign out"
                >
                    <LogOut size={18} />
                </motion.button>
            </div>
        </motion.nav>
    );
}
