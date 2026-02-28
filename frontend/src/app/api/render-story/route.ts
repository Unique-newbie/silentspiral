import { NextResponse } from "next/server";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia } from "@remotion/renderer";
import path from "path";
import os from "os";
import fs from "fs";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { date, content, dominantEmotion, intensity } = body;

        // We need to resolve the absolute path to the Remotion composition entry file.
        // In our project, it's at `src/remotion/index.ts`
        const compositionEntry = path.join(process.cwd(), "src/remotion/index.ts");

        // 1. Bundle the composition
        const bundled = await bundle({
            entryPoint: compositionEntry,
            webpackOverride: (config) => config,
        });

        // 2. Extract compositions to find "EntryStory"
        const comps = await getCompositions(bundled, {
            inputProps: {
                date,
                content,
                dominantEmotion,
                intensity,
            },
        });

        const comp = comps.find((c) => c.id === "EntryStory");
        if (!comp) {
            throw new Error("No composition called EntryStory found");
        }

        // 3. Render the video somewhere temp
        const tempDir = os.tmpdir();
        const outputLocation = path.join(tempDir, `entry-story-${Date.now()}.mp4`);

        await renderMedia({
            composition: comp,
            serveUrl: bundled,
            codec: "h264",
            outputLocation,
            inputProps: {
                date,
                content,
                dominantEmotion,
                intensity,
            },
        });

        // 4. Return the file as a stream
        const fileBuffer = fs.readFileSync(outputLocation);

        // Cleanup the temp file
        try {
            fs.unlinkSync(outputLocation);
        } catch { }

        return new NextResponse(fileBuffer, {
            status: 200,
            headers: {
                "Content-Type": "video/mp4",
                "Content-Disposition": 'attachment; filename="my-journal-story.mp4"',
            },
        });
    } catch (error: any) {
        console.error("Remotion render error:", error);
        return NextResponse.json({ error: error.message || "Failed to render video" }, { status: 500 });
    }
}
