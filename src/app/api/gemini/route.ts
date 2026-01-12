import { GoogleGenerativeAI } from "@google/generative-ai";
import { TimelineJSON } from "@/types/timeline";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { timeline, userIntent, model = "gemini-2.5-flash" } = await req.json();

        if (!process.env.GEMINI_API_KEY) {
            return NextResponse.json({ error: "Missing API Key" }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // Use the requested model, defaulting to the powerful 2.5 flash if available, or fallbacks
        const aiModel = genAI.getGenerativeModel({
            model: model,
            generationConfig: { responseMimeType: "application/json" }
        });

        const systemPrompt = `
        You are the AI Director for REVID, a professional video editing tool.
        Your goal is to modify the TimelineJSON based on the USER INTENT.
        
        CURRENT STATE:
        ${JSON.stringify(timeline)}

        USER INTENT:
        "${userIntent}"

        INSTRUCTIONS:
        1. Return ONLY the valid JSON object for the Timeline. Do not explain.
        2. You can modify:
           - 'words' (text, timing, emotion)
           - 'scenes' (style, camera, background)
           - 'typewriter' settings
        3. INTERPRET CREATIVE DIRECTION:
           - "Make it dramatic" -> Set scene.style='cinematic', scene.camera='zoom'. Add 'audioTracks' with volume envelopes.
           - "Write a script about Mars" -> REPLACE 'words' with new content about Mars. ESTIMATE timings (approx 0.4s per word).
           - "Zoom in on 'Hello'" -> Adjust scene.camera to 'zoom' for that duration.
           - "Make it fast" -> Reduce durationFrames and word spacings.
           - "Make text red" -> Update scene.textColor='#ff0000'.
        
        4. SCRIPT GENERATION RULES:
           - If the user asks to "Write" or "Create" a script, generate new 'words' objects.
           - Assign estimating 'startFrame' and 'endFrame' for each word.
           - Example: Word 1 (0-15), Word 2 (15-30)... assuming 30fps.
           - Ensure the total 'durationFrames' matches the end of the last word.

        5. AUDIO RULES:
           - You can add 'audioTracks' for background music or SFX.
           - Use standard keys for 'volume' (0-1), 'fadeInFrames' (30=1s), 'fadeOutFrames'.
           - 'type' should be 'music' or 'aiVoice'.
        
        CRITICAL:
        - Maintain the integrity of the JSON structure.
        - Ensure 'words' are sorted by startFrame.
        - 'audioTracks' replaces the old 'audio' field.
        `;

        const result = await aiModel.generateContent(systemPrompt);
        const responseText = result.response.text();

        try {
            const newTimeline = JSON.parse(responseText);
            return NextResponse.json(newTimeline);
        } catch (e) {
            console.error("Failed to parse JSON", responseText);
            return NextResponse.json({ error: "Invalid JSON from AI" }, { status: 500 });
        }

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "AI Error" }, { status: 500 });
    }
}
