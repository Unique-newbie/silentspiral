"use client";
import { useMemo } from "react";
import {
    Radar,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    ResponsiveContainer,
    Tooltip
} from "recharts";
import { EMOTION_COLORS, EMOTION_LABELS } from "@/lib/constants";

interface EmotionRadarChartProps {
    emotionFrequency: Record<string, number>;
}

export function EmotionRadarChart({ emotionFrequency }: EmotionRadarChartProps) {
    const data = useMemo(() => {
        // We want to show the "Big 6" or available emotions in a fixed order for a good radar shape
        const CORE_EMOTIONS = ["joy", "surprise", "fear", "sadness", "anger", "neutral"];

        // Find max frequency for the domain
        const maxFreq = Math.max(...Object.values(emotionFrequency), 1);

        return CORE_EMOTIONS.map((emotion) => {
            const count = emotionFrequency[emotion] || 0;
            return {
                emotion: EMOTION_LABELS[emotion] || emotion,
                value: count,
                fullMark: maxFreq,
                fill: EMOTION_COLORS[emotion] || "var(--accent)",
            };
        });
    }, [emotionFrequency]);

    const hasData = Object.values(emotionFrequency).some(v => v > 0);
    if (!hasData) return null;

    return (
        <div style={{ width: "100%", height: 300, position: "relative" }}>
            <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
                    <PolarGrid stroke="var(--border-color)" />
                    <PolarAngleAxis
                        dataKey="emotion"
                        tick={{ fill: "var(--text-muted)", fontSize: 12 }}
                    />
                    <PolarRadiusAxis
                        angle={30}
                        domain={[0, 'dataMax']}
                        tick={false}
                        axisLine={false}
                    />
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
                        formatter={(value: any) => [`${value} entries`, "Frequency"]}
                    />
                    <Radar
                        name="Emotion"
                        dataKey="value"
                        stroke="var(--accent-light)"
                        fill="var(--accent-light)"
                        fillOpacity={0.4}
                    />
                </RadarChart>
            </ResponsiveContainer>
        </div>
    );
}
