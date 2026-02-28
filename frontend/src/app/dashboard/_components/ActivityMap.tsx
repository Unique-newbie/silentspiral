"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, Flame, Award } from "lucide-react";
import { insights, ActivityMapResponse } from "@/lib/api";

const GRID_WEEKS = 20; // Show about 4-5 months of data

export function ActivityMap({ token }: { token: string }) {
    const [data, setData] = useState<ActivityMapResponse | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            insights
                .activityMap(token)
                .then(setData)
                .catch(console.error)
                .finally(() => setLoading(false));
        }
    }, [token]);

    if (loading) {
        return (
            <div className="glass-card" style={{ padding: 24, textAlign: "center" }}>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Loading activity...</p>
            </div>
        );
    }

    if (!data) return null;

    // Generate grid points for the last GRID_WEEKS weeks
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find the exact date of "GRID_WEEKS" weeks ago, starting on a Sunday
    const currentDayOfWeek = today.getDay();
    const daysToSubtract = (GRID_WEEKS - 1) * 7 + currentDayOfWeek;
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - daysToSubtract);

    const grid = Array.from({ length: 7 }, () => Array(GRID_WEEKS).fill(null));

    for (let w = 0; w < GRID_WEEKS; w++) {
        for (let d = 0; d < 7; d++) {
            const cellDate = new Date(startDate);
            cellDate.setDate(startDate.getDate() + (w * 7 + d));
            if (cellDate <= today) {
                grid[d][w] = cellDate;
            }
        }
    }

    const getColor = (count: number) => {
        if (count === 0) return "var(--bg-secondary)";
        if (count === 1) return `color-mix(in srgb, var(--accent-light) 40%, var(--bg-secondary))`;
        if (count === 2) return `color-mix(in srgb, var(--accent-light) 70%, var(--bg-secondary))`;
        return "var(--accent-light)"; // 3+
    };

    const getDayLabel = (d: number) => {
        if (d === 1) return "M";
        if (d === 3) return "W";
        if (d === 5) return "F";
        return "";
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card"
            style={{ padding: 24 }}
        >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 8 }}>
                    <Activity size={16} /> Journaling Activity
                </h3>
                <div style={{ display: "flex", gap: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, color: "orange" }}>
                        <Flame size={16} />
                        <span style={{ fontSize: "0.9rem", fontWeight: 600 }}>{data.current_streak} Day Streak</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-secondary)" }}>
                        <Award size={16} />
                        <span style={{ fontSize: "0.9rem", fontWeight: 600 }}>Best: {data.longest_streak}</span>
                    </div>
                </div>
            </div>

            <div style={{ overflowX: "auto", paddingBottom: 8 }}>
                <div style={{ display: "flex", gap: 4, minWidth: "max-content" }}>
                    {/* Day labels */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 4, paddingRight: 8 }}>
                        {Array.from({ length: 7 }).map((_, d) => (
                            <div
                                key={d}
                                style={{
                                    height: 12,
                                    fontSize: "0.6rem",
                                    color: "var(--text-muted)",
                                    lineHeight: "12px",
                                    textAlign: "right",
                                    width: 12
                                }}
                            >
                                {getDayLabel(d)}
                            </div>
                        ))}
                    </div>

                    {/* Grid columns */}
                    {Array.from({ length: GRID_WEEKS }).map((_, w) => (
                        <div key={w} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            {Array.from({ length: 7 }).map((_, d) => {
                                const cellDate = grid[d][w];
                                let count = 0;
                                let title = "";
                                if (cellDate) {
                                    const dateStr = [ // format as YYYY-MM-DD local time
                                        cellDate.getFullYear(),
                                        String(cellDate.getMonth() + 1).padStart(2, "0"),
                                        String(cellDate.getDate()).padStart(2, "0")
                                    ].join("-");
                                    count = data.heatmap[dateStr] || 0;
                                    title = `${count} entries on ${dateStr}`;
                                }

                                return (
                                    <div
                                        key={`${w}-${d}`}
                                        title={title}
                                        style={{
                                            width: 12,
                                            height: 12,
                                            borderRadius: 3,
                                            background: cellDate ? getColor(count) : "transparent",
                                            border: cellDate && count === 0 ? "1px solid var(--border-color)" : "none",
                                        }}
                                    />
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
}
