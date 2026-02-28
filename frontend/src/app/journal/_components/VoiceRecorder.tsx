"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, AlertCircle } from "lucide-react";

// Add TypeScript support for the Web Speech API
declare global {
    interface Window {
        SpeechRecognition: any;
        webkitSpeechRecognition: any;
    }
}

interface VoiceRecorderProps {
    onTranscription: (text: string) => void;
    isRecordingProp?: boolean;
}

export function VoiceRecorder({ onTranscription }: VoiceRecorderProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isSupported, setIsSupported] = useState(true);
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        // Check for browser support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setIsSupported(false);
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true; // We want interim results so the UI feels responsive
        recognition.lang = "en-US";

        recognition.onstart = () => {
            setIsRecording(true);
            setError(null);
        };

        recognition.onresult = (event: any) => {
            let finalTranscript = "";
            let interimTranscript = "";

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }

            // We only append final transcripts to avoid duplicating text when user pauses
            // Interim transcripts can be shown in a floating UI if desired, but for now we append on final
            // Actually, passing interim might append duplicate text to the main textarea.
            // So let's only pass final transcripts.
            if (finalTranscript) {
                onTranscription(finalTranscript + " ");
            }
        };

        recognition.onerror = (event: any) => {
            console.error("Speech recognition error", event.error);
            setIsRecording(false);

            if (event.error === "not-allowed") {
                setError("Microphone access denied. Please check your browser permissions.");
            } else if (event.error === "no-speech") {
                // Just stopped talking
            } else if (event.error === "network") {
                setError("Network error occurred during speech recognition.");
            } else {
                setError(`Microphone error: ${event.error}`);
            }
        };

        recognition.onend = () => {
            setIsRecording(false);
        };

        recognitionRef.current = recognition;

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, [onTranscription]);

    const toggleRecording = () => {
        if (!recognitionRef.current) return;

        if (isRecording) {
            recognitionRef.current.stop();
        } else {
            setError(null);
            try {
                recognitionRef.current.start();
            } catch (e) {
                // Can happen if already started
                console.error(e);
            }
        }
    };

    if (!isSupported) {
        return null; // Don't show anything if browser doesn't support Web Speech API
    }

    return (
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <motion.button
                type="button"
                onClick={toggleRecording}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    background: isRecording ? "rgba(239, 68, 68, 0.15)" : "var(--bg-secondary)",
                    color: isRecording ? "#ef4444" : "var(--text-secondary)",
                    border: `1px solid ${isRecording ? "rgba(239, 68, 68, 0.3)" : "var(--border-color)"}`,
                    cursor: "pointer",
                    position: "relative",
                }}
                aria-label={isRecording ? "Stop recording" : "Start recording"}
                title="Voice Type (Speech-to-Text)"
            >
                {isRecording && (
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1.5, opacity: 0 }}
                        transition={{
                            repeat: Infinity,
                            duration: 1.5,
                            ease: "easeOut",
                        }}
                        style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            borderRadius: "50%",
                            background: "#ef4444",
                            zIndex: 0,
                        }}
                    />
                )}
                <div style={{ position: "relative", zIndex: 1 }}>
                    {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
                </div>
            </motion.button>

            <AnimatePresence>
                {isRecording && (
                    <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        style={{ fontSize: "0.85rem", color: "#ef4444", fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}
                    >
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ef4444", display: "inline-block" }} />
                        Listening...
                    </motion.div>
                )}

                {error && !isRecording && (
                    <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        style={{ fontSize: "0.8rem", color: "var(--accent-primary)", display: "flex", alignItems: "center", gap: 6 }}
                    >
                        <AlertCircle size={14} />
                        {error}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
