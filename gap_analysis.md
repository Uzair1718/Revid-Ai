# REVID: The "Video OS" Architecture

To surpass CapCut and Descript, REVID must evolve from a "Tool" to a **"Video Operating System"**. It shouldn't just edit; it should **Direct, Assemble, and Polish**.

## 1. The "Super Tool" Spectrum

| Level | Tool | Workflow | AI Role | Limitation |
| :--- | :--- | :--- | :--- | :--- |
| **L1** | Premiere Pro | Manual Timeline | None/Plugin | High Skill Floor |
| **L2** | CapCut | Templates/Tracks | Filters/Effects | Restricted Control |
| **L3** | Descript | Text-to-Audio | Cleanup | Low Visual Fidelity |
| **L4** | **REVID (Goal)** | **Intent-to-Reality** | **Co-Director** | **None** |

## 2. The "Agentic Gap"
Current tools are **Reactive** (User clicks -> Tool acts).
REVID must be **Proactive** (Script exists -> Tool builds).

*   **VS Code** vs **Cursor**: VS Code waits for you to type. Cursor suggests the code.
*   **Premiere** vs **REVID**: Premiere waits for a cut. REVID *suggests* the cut based on the sentence rhythm.

## 3. The "Video OS" Architecture

We need a unified State Machine that synchronizes three layers of reality:

### Layer 1: The Semantic Layer (Script)
*   **Engine**: Rich Text Editor (Not just plain text).
*   **Power Feature**: **Slash Commands**.
    *   Type `/roll` -> Inserts B-roll placeholder.
    *   Type `/zoom` -> Adds camera keyframes.
    *   Type `/duck` -> Lowers music volume for this sentence.

### Layer 2: The Structural Layer (Timeline Graph)
*   **Engine**: A Dependency Graph, not just linear tracks.
    *   *Rule*: "Music volume" depends on "Voice presence".
    *   *Rule*: "Scene duration" depends on "Word count".
*   **Benefit**: You never have to manually adjust sync. If you rewrite the text, the music ducking moves *automatically*.

### Layer 3: The Rendering Layer (Remotion)
*   **Engine**: Headless Browser Rendering.
*   **Power Feature**: **Instant Replay**. The Preview shouldn't lag. It uses low-res proxies for assets and switches to high-res for export.

## 4. The "Director" Agent (Gemini 2.0)
The AI isn't a chatbot. It's a **Background Process**.
*   **Watcher**: It observes your typing.
*   **Suggester**: "This scene is 20s long but the text is only 5s. Auto-fill with B-roll?"
*   **Executor**: It performs the complex JSON graph manipulations.

## 5. Summary of Power Features needed
1.  **Slash Command Editor**: Merge Notion-style writing with Video Editing.
2.  **Semantic Sync**: Deleting text automagically heals the video cuts.
3.  **Local Export**: WebCodecs integration for instant MP4 generation (No server costs).
