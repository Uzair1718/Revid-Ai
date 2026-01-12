import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { prompt } = await req.json();

        if (!process.env.GEMINI_API_KEY) {
            return NextResponse.json({ error: "Missing API Key" }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

        // STRATEGY 1: Gemini 2.0 Flash Experimental (Image Generation)
        // This model (models/gemini-2.0-flash-exp-image-generation) uses the standard generateContent API
        // but is tuned to output images. 
        try {
            const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp-image-generation" });

            // For this specific model, we send the text prompt.
            // The response should contain the image bytes.
            const result = await model.generateContent(prompt);
            const response = result.response;

            // Debugging: Log what we got back
            console.log("Gemini 2.0 Img Gen Response candidates:", response.candidates);

            // We need to extract the image. 
            // Usually it comes as inline data in parts.
            if (response.candidates && response.candidates[0].content.parts) {
                for (const part of response.candidates[0].content.parts) {
                    if (part.inlineData && part.inlineData.mimeType.startsWith("image/")) {
                        const base64Image = part.inlineData.data;
                        const mimeType = part.inlineData.mimeType;
                        return NextResponse.json({
                            url: `data:${mimeType};base64,${base64Image}`,
                            source: 'Gemini 2.0 Flash Image'
                        });
                    }
                }
            }
        } catch (e) {
            console.warn("Gemini 2.0 Flash Image Gen failed:", e);
        }

        // If we reach here, Gemini Generation failed (Strategy 1)
        console.error("All Gemini methods failed.");
        return NextResponse.json({ error: "Image generation failed. Please try again." }, { status: 500 });

    } catch (error: any) {
        console.error("Media Generation Failed:", error.message);
        return NextResponse.json({ error: "Media Generation Failed" }, { status: 500 });
    }
}
