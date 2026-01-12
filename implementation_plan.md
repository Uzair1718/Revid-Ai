# Implementation Plan - REVID "Video OS" Transformation

## Goal
Transform REVID into an **Agentic Video Operating System** where text *is* the timeline.

## User Review Required
> [!IMPORTANT]
> This is a major architectural shift. We are moving from "Clicking Buttons" to "Slash Commands" and "text-driven editing".

## Proposed Changes

### 1. The "Semantic" Engine (Slash Script Editor)
*   **[DONE]** `ScriptEditor.tsx`: Implement a `contentEditable` sync engine.
*   **[IN PROGRESS]** **Slash Commands**:
    *   Parse text for `/commands` (e.g., `/scene cinematic`).
    *   Render these as visual "Chips" in the text editor.
*   **[DONE]** `syncScript.ts`: A reconciler that diffs the text changes and updates the `TimelineJSON` without losing state.

### 2. The "Director" Agent (Gemini 2.0)
*   **[MODIFY]** `api/gemini/route.ts`: Upgrade to **Agent Mode**.
*   **Context**: Pass the *entire* timeline state, not just text.
*   **Capabilities**:
    *   **Auto-B-Roll**: "When the user mentions 'AI', insert a robot clip."
    *   **Pacing**: "This sentence is too fast, slow down the playback speed."

### 3. The "Production" Engine (Local Export)
*   **[NEW]** `src/remotion/RenderManager.tsx`: A client-side render manager.
*   **Technology**: Use `@remotion/renderer` (Lambda/Server-side stub) for generic export flow.
*   **UI**: A "Render Center" panel replacing the simple download button.

## Verification Plan
1.  **Slash Test**: Type `/zoom` in the editor -> Timeline updates with a zoom keyframe.
2.  **Sync Test**: Delete a sentence in the editor -> The corresponding video frames disappear instantly.
3.  **Export Test**: Render a 10s clip to MP4.
