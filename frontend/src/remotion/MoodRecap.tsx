"use client";

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Sequence } from "remotion";
import React from "react";

// Matches dashboard colors
const EMOTION_COLORS: Record<string, string> = {
    joy: "#fbbf24",
    sadness: "#60a5fa",
    anger: "#f87171",
    fear: "#a78bfa",
    surprise: "#34d399",
    disgust: "#fb923c",
    neutral: "#94a3b8",
};

export interface MoodRecapProps {
    period: "week" | "month";
    dominantEmotion: string;
    averageIntensity: number;
    emotionFrequency: Record<string, number>;
    totalEntries: number;
}

export const MoodRecap: React.FC<MoodRecapProps> = ({
    period,
    dominantEmotion,
    averageIntensity,
    emotionFrequency,
    totalEntries,
}) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Entrance animation for entire comp
    const entryProgress = spring({
        frame,
        fps,
        config: { damping: 100, mass: 0.5 },
    });

    const dominantColor = EMOTION_COLORS[dominantEmotion.toLowerCase()] || "#94a3b8";

    // Sort emotions by frequency
    const sortedEmotions = Object.entries(emotionFrequency).sort(([, a], [, b]) => b - a);

    return (
        <AbsoluteFill
            style={{
                backgroundColor: "#0d1117",
                color: "white",
                fontFamily: "Inter, sans-serif",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                opacity: entryProgress,
                padding: 40,
                boxSizing: "border-box",
                position: "relative",
                overflow: "hidden"
            }}
        >
            {/* Background ambient glow based on dominant emotion */}
            <div
                style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: "80%",
                    height: "80%",
                    background: `radial-gradient(circle, ${dominantColor}33 0%, rgba(13,17,23,0) 70%)`,
                    filter: "blur(60px)",
                    zIndex: 0
                }}
            />

            <Sequence from={0} durationInFrames={fps * 5}>
                <TitleScene period={period} dominantEmotion={dominantEmotion} dominantColor={dominantColor} />
            </Sequence>

            <Sequence from={30} durationInFrames={fps * 5}>
                <StatsScene totalEntries={totalEntries} averageIntensity={averageIntensity} dominantColor={dominantColor} />
            </Sequence>

            <Sequence from={60} durationInFrames={fps * 5}>
                <BarChartScene sortedEmotions={sortedEmotions} />
            </Sequence>

            {/* Persistent floating particles */}
            <AbsoluteFill>
                {new Array(15).fill(0).map((_, i) => {
                    const particleY = interpolate(
                        frame + i * 20,
                        [0, 300],
                        [100, -10],
                        { extrapolateRight: "wrap" }
                    );

                    const opacity = interpolate(
                        frame + i * 20,
                        [0, 150, 300],
                        [0, 0.4, 0],
                        { extrapolateRight: "wrap" }
                    );

                    return (
                        <div
                            key={i}
                            style={{
                                position: "absolute",
                                left: `${10 + (i * 7.7) % 80}%`,
                                top: `${particleY}%`,
                                width: 4 + (i % 4),
                                height: 4 + (i % 4),
                                borderRadius: "50%",
                                backgroundColor: dominantColor,
                                opacity,
                                boxShadow: `0 0 10px ${dominantColor}`
                            }}
                        />
                    );
                })}
            </AbsoluteFill>
        </AbsoluteFill>
    );
};

// Sub-components for scenes
const TitleScene: React.FC<{ period: string, dominantEmotion: string, dominantColor: string }> = ({ period, dominantEmotion, dominantColor }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const yOffset = spring({ frame, fps, config: { damping: 12 } });
    const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

    return (
        <div style={{ position: "absolute", top: 100, textAlign: "center", width: "100%", zIndex: 1, opacity, transform: `translateY(${(1 - yOffset) * 20}px)` }}>
            <h2 style={{ fontSize: 24, margin: 0, color: "#8b949e", fontWeight: 400, textTransform: "uppercase", letterSpacing: 2 }}>
                Your {period === "week" ? "Weekly" : "Monthly"} Recap
            </h2>
            <h1 style={{ fontSize: 48, margin: "10px 0", fontWeight: 700 }}>
                Mostly <span style={{ color: dominantColor, textShadow: `0 0 20px ${dominantColor}aa` }}>{dominantEmotion}</span>
            </h1>
        </div>
    );
};

const StatsScene: React.FC<{ totalEntries: number, averageIntensity: number, dominantColor: string }> = ({ totalEntries, averageIntensity, dominantColor }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const progress = spring({ frame, fps, config: { damping: 14 } });
    const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

    const displayEntries = Math.round(progress * totalEntries);
    const displayIntensity = (progress * averageIntensity).toFixed(1);

    return (
        <div style={{ position: "absolute", top: 220, display: "flex", gap: 60, zIndex: 1, opacity }}>
            <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 36, fontWeight: 700, color: "white" }}>{displayEntries}</div>
                <div style={{ fontSize: 16, color: "#8b949e", marginTop: 4 }}>Reflections</div>
            </div>
            <div style={{ width: 1, backgroundColor: "#30363d" }} />
            <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 36, fontWeight: 700, color: dominantColor }}>{displayIntensity}</div>
                <div style={{ fontSize: 16, color: "#8b949e", marginTop: 4 }}>Avg Intensity</div>
            </div>
        </div>
    );
};

const BarChartScene: React.FC<{ sortedEmotions: [string, number][] }> = ({ sortedEmotions }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

    const maxFreq = sortedEmotions.length > 0 ? sortedEmotions[0][1] : 1;

    return (
        <div style={{ position: "absolute", bottom: 80, display: "flex", alignItems: "flex-end", gap: 24, zIndex: 1, opacity, height: 160 }}>
            {sortedEmotions.slice(0, 5).map(([emotion, freq], i) => {
                const barProgress = spring({
                    frame: frame - (i * 5), // Stagger bars
                    fps,
                    config: { damping: 12 }
                });

                const height = Math.max(10, (freq / maxFreq) * 120 * barProgress);
                const color = EMOTION_COLORS[emotion.toLowerCase()] || "#94a3b8";

                return (
                    <div key={emotion} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                        <div style={{
                            width: 30,
                            height,
                            backgroundColor: color,
                            borderRadius: "4px 4px 0 0",
                            boxShadow: `0 0 15px ${color}66`
                        }} />
                        <div style={{ fontSize: 14, color: "#c9d1d9", textTransform: "capitalize" }}>{emotion}</div>
                    </div>
                );
            })}
        </div>
    );
};
