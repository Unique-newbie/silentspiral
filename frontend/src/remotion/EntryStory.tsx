"use client";

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Sequence } from "remotion";
import React from "react";
import { EMOTION_COLORS, EMOTION_LABELS } from "../lib/constants";

export interface EntryStoryProps {
    date: string;
    content: string;
    dominantEmotion: string;
    intensity: number;
}

export const EntryStory: React.FC<EntryStoryProps> = ({
    date,
    content,
    dominantEmotion,
    intensity,
}) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const dominantColor = EMOTION_COLORS[dominantEmotion.toLowerCase()] || "#94a3b8";
    const emotionLabel = EMOTION_LABELS[dominantEmotion.toLowerCase()] || dominantEmotion;

    // Intro fade-in
    const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

    return (
        <AbsoluteFill
            style={{
                backgroundColor: "#0d1117",
                color: "white",
                fontFamily: "Inter, sans-serif",
                display: "flex",
                flexDirection: "column",
                padding: 60,
                boxSizing: "border-box",
                position: "relative",
                overflow: "hidden"
            }}
        >
            {/* Ambient Background */}
            <div
                style={{
                    position: "absolute",
                    top: "30%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: "120%",
                    height: "120%",
                    background: `radial-gradient(circle, ${dominantColor}22 0%, rgba(13,17,23,0) 60%)`,
                    filter: "blur(80px)",
                    zIndex: 0
                }}
            />

            <Sequence from={0} durationInFrames={fps * 3}>
                <IntroScene date={date} emotionLabel={emotionLabel} dominantColor={dominantColor} />
            </Sequence>

            <Sequence from={fps * 2.5} durationInFrames={fps * 7.5}>
                <StoryScene content={content} dominantColor={dominantColor} />
            </Sequence>

            {/* Floating Particles */}
            <AbsoluteFill style={{ zIndex: 0 }}>
                {new Array(Math.min(Math.round(intensity * 2), 20)).fill(0).map((_, i) => {
                    const particleY = interpolate(
                        frame + i * 30,
                        [0, 300],
                        [110, -10],
                        { extrapolateRight: "wrap" }
                    );
                    const pOpacity = interpolate(
                        frame + i * 15,
                        [0, 150, 300],
                        [0, 0.5, 0],
                        { extrapolateRight: "wrap" }
                    );

                    return (
                        <div
                            key={i}
                            style={{
                                position: "absolute",
                                left: `${5 + (i * 13) % 90}%`,
                                top: `${particleY}%`,
                                width: 3 + (i % 5),
                                height: 3 + (i % 5),
                                borderRadius: "50%",
                                backgroundColor: dominantColor,
                                opacity: pOpacity,
                                boxShadow: `0 0 12px ${dominantColor}`
                            }}
                        />
                    );
                })}
            </AbsoluteFill>
        </AbsoluteFill>
    );
};

// Sub-components
const IntroScene: React.FC<{ date: string, emotionLabel: string, dominantColor: string }> = ({ date, emotionLabel, dominantColor }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const yOffset = spring({ frame, fps, config: { damping: 14 } });
    const opacity = interpolate(frame, [0, 20, fps * 2.5, fps * 3], [0, 1, 1, 0], { extrapolateRight: "clamp" });

    return (
        <AbsoluteFill style={{ display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1, opacity }}>
            <div style={{ transform: `translateY(${(1 - yOffset) * 30}px)`, textAlign: "center" }}>
                <h2 style={{ fontSize: 24, margin: 0, color: "#8b949e", fontWeight: 500, letterSpacing: 1 }}>
                    {new Date(date).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                </h2>
                <div style={{ marginTop: 20, display: "inline-block", padding: "8px 24px", borderRadius: 30, border: `1px solid ${dominantColor}55`, background: `${dominantColor}15` }}>
                    <h1 style={{ fontSize: 32, margin: 0, fontWeight: 600, color: dominantColor, textShadow: `0 0 20px ${dominantColor}88` }}>
                        Feeling {emotionLabel}
                    </h1>
                </div>
            </div>
        </AbsoluteFill>
    );
};

const StoryScene: React.FC<{ content: string, dominantColor: string }> = ({ content, dominantColor }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
    const yOffset = spring({ frame, fps, config: { damping: 20, mass: 1 } });

    // Truncate content if it's too long, or let it scroll?
    // Let's just show a chunk with nice typography
    const words = content.split(" ").slice(0, 40); // limit to 40 words for visual impact
    const displayContent = words.join(" ") + (content.split(" ").length > 40 ? "..." : "");

    return (
        <AbsoluteFill style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "0 10%", zIndex: 1, opacity }}>
            <div style={{
                transform: `translateY(${(1 - yOffset) * 40}px)`,
                textAlign: "center",
                width: "100%"
            }}>
                <div
                    style={{
                        fontSize: 42,
                        lineHeight: 1.5,
                        fontWeight: 300,
                        color: "#e6edf3",
                        fontStyle: "italic",
                        textShadow: "0 4px 20px rgba(0,0,0,0.5)"
                    }}
                >
                    "{displayContent}"
                </div>
                <div style={{ marginTop: 60, width: 80, height: 4, background: dominantColor, borderRadius: 2, margin: "60px auto 0", opacity: 0.6, boxShadow: `0 0 10px ${dominantColor}` }} />
            </div>
        </AbsoluteFill>
    );
};
