import { NextRequest, NextResponse } from 'next/server';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
import os from 'os';

export const maxDuration = 300; // Allow 5 minutes for processing

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { timeline } = body;

        if (!timeline) {
            return NextResponse.json({ error: "Missing timeline data" }, { status: 400 });
        }

        console.log("Starting render process...");

        // 1. Bundle the composition
        // We point to the entry point we just created
        const entryPoint = path.join(process.cwd(), 'src', 'remotion', 'index.ts');
        console.log("Bundling from:", entryPoint);

        const bundled = await bundle({
            entryPoint,
            // If you have special webpack config, customWebpackConfig here
        });

        // 2. Select composition
        const composition = await selectComposition({
            serveUrl: bundled,
            id: 'Main',
            inputProps: { timeline },
        });

        // 3. Render
        const tmpDir = os.tmpdir();
        const outputFile = path.join(tmpDir, `revid-export-${Date.now()}.mp4`);

        console.log("Rendering to:", outputFile);

        await renderMedia({
            composition,
            serveUrl: bundled,
            codec: 'h264',
            outputLocation: outputFile,
            inputProps: { timeline },
        });

        // 4. Read file and return stream
        const fileBuffer = fs.readFileSync(outputFile);

        // Clean up
        // fs.unlinkSync(outputFile); // Optional: clean up immediately or via cron

        return new NextResponse(fileBuffer, {
            headers: {
                'Content-Type': 'video/mp4',
                'Content-Disposition': 'attachment; filename="video.mp4"',
            },
        });

    } catch (error: any) {
        console.error("Render error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to render video" },
            { status: 500 }
        );
    }
}
