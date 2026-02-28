"use client";
import { useMemo } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { EMOTION_COLORS, EMOTION_LABELS } from "@/lib/constants";
import { motion } from "framer-motion";

interface EmotionDonutChartProps {
    emotionFrequency: Record<string, number>;
}

export function EmotionDonutChart({ emotionFrequency }: EmotionDonutChartProps) {
    const data = useMemo(() => {
        return Object.entries(emotionFrequency)
            .filter(([, count]) => count > 0)
            .map(([emotion, count]) => ({
                name: EMOTION_LABELS[emotion] || emotion,
                value: count,
                color: EMOTION_COLORS[emotion] || "var(--text-primary)",
            }))
            .sort((a, b) => b.value - a.value);
    }, [emotionFrequency]);

    if (data.length === 0) return null;

    return (
        <div style={{ width: "100%", height: 250, position: "relative" }}>
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{
                            background: "var(--bg-secondary)",
                            border: "1px solid var(--border-color)",
                            borderRadius: "var(--radius)",
                            color: "var(--text-primary)",
                            fontSize: "0.85rem",
                            boxShadow: "0 8px 16px rgba(0,0,0,0.2)",
                        }}
                        itemStyle={{ color: "var(--text-primary)" }}
                        cursor={{ fill: "transparent" }}
                    />
                </PieChart>
            </ResponsiveContainer>

            {/* Center Label */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    textAlign: "center",
                    pointerEvents: "none",
                }}
            >
                <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-primary)" }}>
                    {data.reduce((acc, cv) => acc + cv.value, 0)}
                </div>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1 }}>
                    Entries
                </div>
            </motion.div>
        </div>
    );
}
