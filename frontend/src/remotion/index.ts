import React from "react";
import { registerRoot, Composition } from "remotion";
import { EntryStory } from "./EntryStory";

const RemotionRoot: React.FC = () => {
    return (
        <Composition
            id= "EntryStory"
    component = { EntryStory }
    durationInFrames = { 150}
    fps = { 30}
    width = { 1080}
    height = { 1920}
    defaultProps = {{
        date: new Date().toISOString(),
            content: "Default content for Remotion evaluation.",
                dominantEmotion: "neutral",
                    intensity: 5
    }
}
        />
    );
};

registerRoot(RemotionRoot);
