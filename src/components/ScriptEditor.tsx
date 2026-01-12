"use client";
import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import styles from '../styles/ScriptEditor.module.css';
import { Sparkles, Wand2, Zap, Play, Pause, RefreshCw } from 'lucide-react';

export default function ScriptEditor() {
    const { timeline, currentTime, setCurrentTime, isGenerating, setIsGenerating, setTimeline, setScriptText, isPlaying, setIsPlaying } = useStore();
    const [prompt, setPrompt] = useState("");
    const [editMode, setEditMode] = useState(true);
    const [selectedModel, setSelectedModel] = useState("gemini-2.5-flash"); // Default to 2.5
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Derived plain text for the editor
    const scriptText = timeline.words.map(w => w.text).join(" ");

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
        }
    }, [scriptText]);

    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setScriptText(e.target.value);
    };

    const handleAICommand = async (intent: string) => {
        if (isGenerating) return;
        setIsGenerating(true);
        // Mock fallback check
        if (!process.env.NEXT_PUBLIC_GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
            // Simulate network delay
            await new Promise(r => setTimeout(r, 1000));
        }

        try {
            const res = await fetch('/api/gemini', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    timeline,
                    userIntent: prompt || intent,
                    model: selectedModel
                })
            });
            const data = await res.json();
            if (data.words) setTimeline(data);
        } catch (e) {
            console.error(e);
        } finally {
            setIsGenerating(false);
            setPrompt("");
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter') {
            const cursorPosition = e.currentTarget.selectionStart;
            const textBeforeCursor = scriptText.substring(0, cursorPosition);
            const activeLineStart = textBeforeCursor.lastIndexOf('\n') + 1;
            const activeLine = textBeforeCursor.substring(activeLineStart);

            if (activeLine.trim().startsWith('/')) {
                e.preventDefault();
                // It's a command! Execute it.
                const command = activeLine.trim(); // e.g., "/cinematic"
                handleAICommand(command);

                // Remove the command line from the text
                const textAfterCursor = scriptText.substring(cursorPosition);
                const newText = scriptText.substring(0, activeLineStart) + textAfterCursor;
                setScriptText(newText);
            }
        }
    };

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className="panel-header justify-between bg-[#141629]">
                <div className="flex items-center gap-2">
                    <span className="font-bold text-white tracking-widest text-xs">REVID OS</span>
                    <span className="text-[9px] bg-blue-900/30 text-blue-300 px-1 rounded flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                        SYNCED
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <select
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value)}
                        className="bg-transparent text-secondary-text text-xs border-none outline-none cursor-pointer hover:text-white"
                    >
                        <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                        <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
                        <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash</option>
                    </select>
                    <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="icon-btn hover:text-green-400"
                    >
                        {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                    </button>
                    <button onClick={() => setEditMode(!editMode)} className={`text-[10px] px-2 py-1 rounded transition-colors ${editMode ? 'bg-[#222544] text-white' : 'text-gray-500 hover:text-white'}`}>
                        {editMode ? 'EDITING' : 'PREVIEW'}
                    </button>
                </div>
            </div>

            {/* AI Command Bar (The "Director" Interface) */}
            <div className="p-3 border-b border-[#222544] bg-[#0d0f1e]">
                <div className="relative flex items-center">
                    <Wand2 className="absolute left-3 text-purple-400" size={14} />
                    <input
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAICommand(prompt)}
                        placeholder="Type here or use / in the editor (e.g., /cinematic)..."
                        className="w-full bg-[#141629] border border-[#222544] text-white text-xs pl-9 pr-3 py-2 rounded-lg focus:border-purple-500 focus:outline-none placeholder-gray-600 transition-all font-mono"
                    />
                    {isGenerating && (
                        <RefreshCw className="absolute right-3 text-gray-500 animate-spin" size={14} />
                    )}
                </div>
            </div>

            {/* The "Reality" Engine */}
            <div className="flex-1 overflow-y-auto relative bg-[#070a1b] p-6 selection:bg-purple-900/50">
                {editMode ? (
                    <textarea
                        ref={textareaRef}
                        value={scriptText}
                        onChange={handleTextChange}
                        onKeyDown={handleKeyDown}
                        className="w-full h-full bg-transparent text-lg text-gray-300 outline-none resize-none font-serif leading-relaxed"
                        spellCheck={false}
                        placeholder="Type your script... Use / to command basic AI actions..."
                    />
                ) : (
                    <div className="text-lg leading-relaxed font-serif text-gray-400">
                        {timeline.words.map((word) => {
                            const startTime = word.startFrame / 30;
                            const endTime = word.endFrame / 30;
                            const isActive = currentTime >= startTime && currentTime < endTime;

                            return (
                                <span
                                    key={word.id}
                                    className={`
                                        cursor-pointer transition-colors duration-100 rounded px-0.5
                                        ${isActive ? 'bg-blue-600/30 text-white font-medium' : 'hover:text-white hover:bg-[#1a1d35]'}
                                    `}
                                    onClick={() => setCurrentTime(startTime)}
                                >
                                    {word.text}{' '}
                                </span>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Footer Info */}
            <div className="h-6 bg-[#0d0f1e] border-t border-[#222544] flex items-center justify-between px-4 text-[10px] text-gray-600 font-mono">
                <span>{timeline.words.length} WORDS</span>
                <span>{(timeline.durationFrames / 30).toFixed(1)}s</span>
            </div>
        </div>
    );
}
