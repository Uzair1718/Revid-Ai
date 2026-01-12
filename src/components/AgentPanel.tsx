"use client";
import React, { useState } from 'react';
import { Sparkles, Zap, Film, Music, Type, Send } from 'lucide-react';
import { useStore } from '../store/useStore';

const AgentCommand = ({ icon: Icon, label, onClick, disabled }: { icon: any, label: string, onClick: () => void, disabled?: boolean }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className="flex items-center gap-2 w-full p-2 rounded bg-[#1a1d35] border border-[#222544] hover:border-blue-500 hover:bg-[#222544] transition-all text-xs text-secondary-text hover:text-white disabled:opacity-50 disabled:cursor-not-allowed group"
    >
        <div className="w-6 h-6 rounded-full bg-blue-900/30 flex items-center justify-center text-blue-400 group-hover:text-blue-300">
            <Icon size={12} />
        </div>
        <span>{label}</span>
    </button>
);

export default function AgentPanel() {
    const { timeline, setTimeline, isGenerating, setIsGenerating } = useStore();
    const [prompt, setPrompt] = useState("");

    const handleCommand = async (command: string) => {
        setIsGenerating(true);
        try {
            const res = await fetch('/api/gemini', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    timeline,
                    userIntent: command
                })
            });

            if (!res.ok) throw new Error("AI request failed");

            const newTimeline = await res.json();
            if (newTimeline) {
                setTimeline(newTimeline);
            }
        } catch (error) {
            console.error(error);
            alert("Failed to generate content. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="flex flex-col h-full">
            <div className="panel-header flex items-center gap-2">
                <Sparkles size={14} className="text-purple-400" />
                <span>Gemini Agent</span>
            </div>

            <div className="p-4 flex-1 overflow-y-auto">
                <div className="mb-6">
                    <h3 className="text-[10px] uppercase font-bold text-gray-500 mb-3 tracking-wider">Quick Actions</h3>
                    <div className="space-y-2">
                        <AgentCommand
                            icon={Zap}
                            label="Make it Viral"
                            onClick={() => handleCommand("Make it viral (Fast paced, quick cuts)")}
                            disabled={isGenerating}
                        />
                        <AgentCommand
                            icon={Film}
                            label="Make it Cinematic"
                            onClick={() => handleCommand("Make it cinematic (Slow pan, dramatic music)")}
                            disabled={isGenerating}
                        />
                        <AgentCommand
                            icon={Music}
                            label="Add Emotional Music"
                            onClick={() => handleCommand("Add emotional background music")}
                            disabled={isGenerating}
                        />
                        <AgentCommand
                            icon={Type}
                            label="Turn into Typewriter"
                            onClick={() => handleCommand("Convert all scenes to typewriter style")}
                            disabled={isGenerating}
                        />
                    </div>
                </div>

                <div className="mb-4">
                    <h3 className="text-[10px] uppercase font-bold text-gray-500 mb-3 tracking-wider">Custom Instruction</h3>
                    <div className="relative">
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Ask Gemini to edit..."
                            className="w-full bg-[#070a1b] border border-[#222544] rounded-lg p-3 text-xs text-white min-h-[100px] outline-none focus:border-purple-500 resize-none placeholder:text-gray-600"
                            disabled={isGenerating}
                        />
                        <button
                            onClick={() => {
                                if (prompt.trim()) {
                                    handleCommand(prompt);
                                    setPrompt("");
                                }
                            }}
                            disabled={!prompt.trim() || isGenerating}
                            className="absolute bottom-2 right-2 p-1.5 rounded-full bg-purple-600 text-white hover:bg-purple-500 disabled:opacity-50 disabled:bg-gray-700 transition-colors"
                        >
                            <Send size={12} />
                        </button>
                    </div>
                </div>

                {isGenerating && (
                    <div className="flex items-center gap-2 text-xs text-purple-400 animate-pulse justify-center mt-4">
                        <Sparkles size={12} />
                        <span>Gemini is thinking...</span>
                    </div>
                )}
            </div>
        </div>
    );
}
