"use client";
import { useMemo } from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip, CartesianGrid } from "recharts";
import { format, parseISO } from "date-fns";

interface EmotionTrendChartProps {
    timeline: Array<{
        date: string;
        intensity: number;
        emotion: string;
    }>;
}

export function EmotionTrendChart({ timeline }: EmotionTrendChartProps) {
    const data = useMemo(() => {
        // Sort by date ascending
        const sorted = [...timeline].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        return sorted.map((t) => ({
            ...t,
            // Format to a readable short date like "Oct 12"
            displayDate: format(parseISO(t.date), "MMM d"),
        }));
    }, [timeline]);

    if (!data || data.length === 0) return null;

    return (
        <div style={{ width: "100%", height: 300, marginTop: 16 }}>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="colorIntensity" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--accent-light)" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="var(--accent-light)" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                    <XAxis
                        dataKey="displayDate"
                        stroke="var(--text-muted)"
                        fontSize={12}
                        tickMargin={10}
                        axisLine={false}
                        tickLine={false}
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
                        labelStyle={{ color: "var(--text-muted)", marginBottom: 4 }}
                        itemStyle={{ color: "var(--text-primary)", fontWeight: 500 }}
                        cursor={{ stroke: "var(--accent-light)", strokeWidth: 1, strokeDasharray: "4 4" }}
                        // @ts-ignore - Recharts Formatter type definitions for tooltip are highly strict and incorrect
                        formatter={(value: any, name: any, props: any) => [
                            `${value ?? 0}/10 (${props.payload.emotion})`,
                            "Intensity"
                        ]}
                    />
                    <Area
                        type="monotone"
                        dataKey="intensity"
                        stroke="var(--accent-light)"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorIntensity)"
                        activeDot={{ r: 6, fill: "var(--teal)", stroke: "var(--bg-primary)", strokeWidth: 2 }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
