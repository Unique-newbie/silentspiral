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

export default function Sidebar() {
    const { user, logout } = useAuth();
    const pathname = usePathname();

    return (
        <>
            {/* Desktop Sidebar */}
            <motion.aside
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="desktop-sidebar"
                style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: "260px",
                    height: "100vh",
                    borderRight: "1px solid var(--border)",
                    background: "var(--bg-card)",
                    display: "flex",
                    flexDirection: "column",
                    padding: "32px 20px",
                    zIndex: "var(--z-sidebar)" as unknown as number,
                }}
            >
                {/* Logo & Branding */}
                <Link href="/journal" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 12, marginBottom: 48, paddingLeft: 8 }}>
                    <motion.div
                        whileHover={{ scale: 1.05, rotate: 5 }}
                        style={{
                            width: 40,
                            height: 40,
                            borderRadius: "12px",
                            background: "var(--gradient-primary)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "0 4px 20px var(--border-glow)",
                        }}
                    >
                        <Feather size={20} color="white" />
                    </motion.div>
                    <span style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
                        Silent Spiral
                    </span>
                </Link>

                {/* Navigation Links */}
                <nav style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                    {NAV_ITEMS.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                        const Icon = item.icon;

                        return (
                            <Link href={item.href} key={item.href} style={{ textDecoration: "none" }}>
                                <motion.div
                                    whileHover={{ x: 4 }}
                                    style={{
                                        position: "relative",
                                        padding: "12px 16px",
                                        borderRadius: "12px",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 16,
                                        color: isActive ? "var(--text-primary)" : "var(--text-muted)",
                                        fontWeight: isActive ? 600 : 500,
                                        transition: "color 0.2s",
                                    }}
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="sidebar-active"
                                            transition={{ type: "spring", stiffness: 300, damping: 24 }}
                                            style={{
                                                position: "absolute",
                                                inset: 0,
                                                background: "var(--bg-secondary)",
                                                border: "1px solid var(--border)",
                                                borderRadius: "12px",
                                                zIndex: -1,
                                            }}
                                        />
                                    )}
                                    <Icon size={20} color={isActive ? "var(--accent-light)" : "currentColor"} />
                                    <span>{item.label}</span>
                                </motion.div>
                            </Link>
                        );
                    })}
                </nav>

                {/* User Profile / Logout */}
                <div style={{ paddingTop: 24, borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 16 }}>
                    {user && (
                        <div style={{ padding: "0 8px", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                            <div>{user.email}</div>
                        </div>
                    )}
                    <button
                        onClick={logout}
                        style={{
                            background: "transparent",
                            color: "var(--text-muted)",
                            border: "none",
                            padding: "10px 8px",
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            cursor: "pointer",
                            fontSize: "0.9rem",
                            fontWeight: 500,
                            textAlign: "left",
                            transition: "color 0.2s",
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = "var(--rose)")}
                        onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
                    >
                        <LogOut size={18} />
                        Sign Out
                    </button>
                </div>
            </motion.aside>

            {/* Mobile Bottom Navigation */}
            <nav
                className="mobile-bottom-nav"
                style={{
                    position: "fixed",
                    bottom: 0,
                    left: 0,
                    width: "100%",
                    height: "70px",
                    background: "var(--bg-glass-strong)",
                    backdropFilter: "blur(20px)",
                    borderTop: "1px solid var(--border)",
                    display: "none", // Will be overridden by CSS query
                    justifyContent: "space-around",
                    alignItems: "center",
                    padding: "0 16px",
                    zIndex: "var(--z-mobile-nav)" as unknown as number,
                }}
            >
                {NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                    const Icon = item.icon;
                    return (
                        <Link href={item.href} key={item.href} style={{ textDecoration: "none" }}>
                            <div style={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                gap: 4,
                                color: isActive ? "var(--accent-light)" : "var(--text-muted)"
                            }}>
                                <Icon size={22} />
                                <span style={{ fontSize: "0.65rem", fontWeight: isActive ? 600 : 500 }}>{item.label}</span>
                            </div>
                        </Link>
                    );
                })}
            </nav>
        </>
    );
}
