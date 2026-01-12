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
           - 'visualObjects' (overlay images/emojis)
           - 'globalEffects' (grain, vignette, chromatic-aberration)
           - 'audioTracks'

        3. INTERPRET CREATIVE DIRECTION:
           - "Make it cinematic" -> 
             - Set globalEffects: grain(0.2), vignette(0.4). 
             - Set scene.style='cinematic'.
             - Set scene.textAnimation='fade'.
           - "Make it aggressive / viral" -> 
             - Set scene.textAnimation='scale'. 
             - Set visualObjects loopAnimation='shake'.
             - Set globalEffects: chromatic-aberration(0.3).
           - "Zoom in on 'Hello'" -> Adjust scene.camera to 'zoom' for that duration.
        
        4. DATA STRUCTURES:
           - VISUAL OBJECTS:
             {
               id: "uuid",
               type: "emoji" | "shape",
               file: "/emojis/fire.png",
               x: 50, y: 50, width: 20, height: 20,
               enterAnimation: { type: "slide" | "fade" | "scale" | "bounce", duration: 30 },
               loopAnimation: { type: "pulse" | "shake", duration: 60 },
               exitAnimation: { type: "fade" | "scale", duration: 30 }
             }
           - GLOBAL EFFECTS:
             [
               { type: "grain", intensity: 0.2, enabled: true },
               { type: "vignette", intensity: 0.5, enabled: true }
             ]

        5. AUDIO RULES:
           - Add 'audioTracks' for background music.
           - Files: '/audio/epic-cinematic-trailer.mp3', '/audio/lofi.mp3', '/audio/stomping-rock.mp3'.
        
        CRITICAL:
        - Maintain valid JSON.
        - Ensure 'words' are sorted by startFrame.
        - Do not remove existing content unless asked.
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
