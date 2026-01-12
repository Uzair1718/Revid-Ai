"use client";
import React, { useState } from 'react';
import styles from '../styles/Studio.module.css';
import ScriptEditor from './ScriptEditor';
import InteractiveCanvas from './canvas/InteractiveCanvas';

import AgentPanel from './AgentPanel';
import ExportPanel from './ExportPanel';
import { Layers, Box, Type, Music, Settings, Download, Film, Sparkles, LayoutPanelLeft, Play, Search, Upload } from 'lucide-react';
import { useStore } from '../store/useStore';

const SidebarItem = ({ icon: Icon, id, active, onClick }: { icon: any, id: string, active: boolean, onClick: () => void }) => (
    <div
        onClick={onClick}
        className={`${styles.sidebarItem} ${active ? styles.active : ''} cursor-pointer hover:text-white transition-colors`}
    >
        <Icon size={20} />
    </div>
);

const Inspector = () => {
    const { timeline, activeSceneId, updateScene, updateSceneTiming, updateTypewriter, activeVisualObjectId, updateVisualObject } = useStore();
    const activeScene = timeline.scenes.find(s => s.id === activeSceneId);
    const activeObject = timeline.visualObjects?.find(o => o.id === activeVisualObjectId);

    // Helper for adding keyframes
    const handleAddKeyframe = (property: string, value: number) => {
        if (!activeObject) return;
        // Keyframe is relative to object start
        const relativeFrame = useStore.getState().currentTime - activeObject.startFrame;
        if (relativeFrame < 0 || relativeFrame > activeObject.durationFrames) {
            alert("Playhead must be inside the object duration to add keyframe");
            return;
        }
        useStore.getState().addKeyframe(activeObject.id, property, relativeFrame, value);
    };

    const PropertyRow = ({ label, value, onChange, property }: { label: string, value: number, onChange: (val: number) => void, property: string }) => (
        <div>
            <div className="flex justify-between mb-1">
                <label className="text-[9px] text-gray-500">{label}</label>
                <div onClick={() => handleAddKeyframe(property, value)} className="cursor-pointer text-gray-600 hover:text-purple-400" title="Add Keyframe">
                    <div className="w-2 h-2 rotate-45 border border-current bg-transparent hover:bg-purple-500 transition-colors"></div>
                </div>
            </div>
            <input
                type="number"
                value={value}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                className="w-full bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded"
            />
        </div>
    );

    // Render Inspector for Visual Object
    if (activeVisualObjectId && activeObject) {
        return (
            <div className="flex flex-col h-full">
                <div className="panel-header text-purple-400">
                    Object Properties
                </div>
                <div className="p-4 text-gray-400 text-sm overflow-y-auto">
                    <div className="mb-4 text-center">
                        <img src={activeObject.file} className="h-16 mx-auto mb-2 invert opacity-50" />
                        <div className="text-xs text-center text-gray-500">{activeObject.file.split('/').pop()}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <PropertyRow
                            label="Position X (%)"
                            value={activeObject.x}
                            onChange={(val) => updateVisualObject(activeObject.id, { x: val })}
                            property="x"
                        />
                        <PropertyRow
                            label="Position Y (%)"
                            value={activeObject.y}
                            onChange={(val) => updateVisualObject(activeObject.id, { y: val })}
                            property="y"
                        />
                        <PropertyRow
                            label="Width (%)"
                            value={activeObject.width}
                            onChange={(val) => updateVisualObject(activeObject.id, { width: val })}
                            property="width"
                        />
                        <PropertyRow
                            label="Rotation (deg)"
                            value={activeObject.rotation}
                            onChange={(val) => updateVisualObject(activeObject.id, { rotation: val })}
                            property="rotation"
                        />
                    </div>

                    <div className="mb-4">
                        <div className="flex justify-between mb-1">
                            <label className="text-[9px] text-gray-500">Opacity</label>
                            <div onClick={() => handleAddKeyframe("opacity", activeObject.opacity)} className="cursor-pointer text-gray-600 hover:text-purple-400" title="Add Keyframe">
                                <div className="w-2 h-2 rotate-45 border border-current bg-transparent hover:bg-purple-500 transition-colors"></div>
                            </div>
                        </div>
                        <input
                            type="range" min="0" max="1" step="0.1"
                            value={activeObject.opacity}
                            onChange={(e) => updateVisualObject(activeObject.id, { opacity: parseFloat(e.target.value) })}
                            className="w-full h-1 bg-[#27272a] rounded-lg appearance-none cursor-pointer accent-yellow-500"
                        />
                    </div>

                    <div className="border-t border-[#3f3f46] pt-4">
                        <label className="block text-[10px] uppercase font-bold tracking-wider mb-3 text-purple-400">Timing</label>
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="text-[9px] text-gray-500 block mb-1">Start Frame</label>
                                <input
                                    type="number"
                                    value={activeObject.startFrame}
                                    onChange={(e) => updateVisualObject(activeObject.id, { startFrame: parseInt(e.target.value) })}
                                    className="w-full bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded"
                                />
                            </div>
                            <div>
                                <label className="text-[9px] text-gray-500 block mb-1">Duration (frames)</label>
                                <input
                                    type="number"
                                    value={activeObject.durationFrames}
                                    onChange={(e) => updateVisualObject(activeObject.id, { durationFrames: parseInt(e.target.value) })}
                                    className="w-full bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Text Properties */}
                    {activeObject.type === 'text' && (
                        <div className="border-t border-[#3f3f46] pt-4 mt-4">
                            <label className="block text-[10px] uppercase font-bold tracking-wider mb-3 text-purple-300">Typography</label>

                            <div className="mb-3">
                                <label className="text-[9px] text-gray-500 block mb-1">Content</label>
                                <textarea
                                    value={activeObject.text || ''}
                                    onChange={(e) => updateVisualObject(activeObject.id, { text: e.target.value })}
                                    className="w-full bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded h-16 resize-none"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2 mb-3">
                                <div>
                                    <label className="text-[9px] text-gray-500 block mb-1">Font Family</label>
                                    <select
                                        value={activeObject.fontFamily || 'Inter'}
                                        onChange={(e) => updateVisualObject(activeObject.id, { fontFamily: e.target.value })}
                                        className="w-full bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded"
                                    >
                                        <option value="Inter">Inter</option>
                                        <option value="Poppins">Poppins</option>
                                        <option value="Playfair Display">Playfair Display</option>
                                        <option value="Roboto">Roboto</option>
                                        <option value="Courier New">Courier New</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[9px] text-gray-500 block mb-1">Font Weight</label>
                                    <select
                                        value={activeObject.fontWeight || 400}
                                        onChange={(e) => updateVisualObject(activeObject.id, { fontWeight: parseInt(e.target.value) })}
                                        className="w-full bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded"
                                    >
                                        <option value="300">Light</option>
                                        <option value="400">Regular</option>
                                        <option value="700">Bold</option>
                                        <option value="900">Black</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 mb-3">
                                <div>
                                    <label className="text-[9px] text-gray-500 block mb-1">Size (px)</label>
                                    <div className="flex justify-between mb-1">
                                        <div onClick={() => handleAddKeyframe("fontSize", activeObject.fontSize || 40)} className="cursor-pointer text-gray-600 hover:text-purple-400 ml-auto" title="Add Keyframe">
                                            <div className="w-2 h-2 rotate-45 border border-current bg-transparent hover:bg-purple-500 transition-colors"></div>
                                        </div>
                                    </div>
                                    <input
                                        type="number"
                                        value={activeObject.fontSize || 40}
                                        onChange={(e) => updateVisualObject(activeObject.id, { fontSize: parseInt(e.target.value) })}
                                        className="w-full bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded"
                                    />
                                </div>
                                <div>
                                    <label className="text-[9px] text-gray-500 block mb-1">Color</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="color"
                                            value={activeObject.color || '#ffffff'}
                                            onChange={(e) => updateVisualObject(activeObject.id, { color: e.target.value })}
                                            className="h-9 bg-transparent border-none cursor-pointer p-0"
                                        />
                                        <input
                                            type="text"
                                            value={activeObject.color || '#ffffff'}
                                            onChange={(e) => updateVisualObject(activeObject.id, { color: e.target.value })}
                                            className="flex-1 bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mb-3">
                                <label className="text-[9px] text-gray-500 block mb-1">Alignment</label>
                                <div className="flex border border-[#3f3f46] rounded overflow-hidden">
                                    {(['left', 'center', 'right'] as const).map(align => (
                                        <button
                                            key={align}
                                            onClick={() => updateVisualObject(activeObject.id, { textAlign: align })}
                                            className={`flex-1 py-1 text-[10px] capitalize ${activeObject.textAlign === align ? 'bg-pink-500/20 text-purple-300' : 'bg-[#09090b] text-gray-500 hover:text-white'}`}
                                        >
                                            {align}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Animation Controls */}
                    <div className="border-t border-[#3f3f46] pt-4 mt-4">
                        <label className="block text-[10px] uppercase font-bold tracking-wider mb-3 text-blue-400">Animations</label>

                        <div className="mb-3">
                            <label className="text-[9px] text-gray-500 block mb-1">Enter Animation</label>
                            <select
                                value={activeObject.enterAnimation?.type || 'none'}
                                onChange={(e) => updateVisualObject(activeObject.id, {
                                    enterAnimation: {
                                        type: e.target.value as any,
                                        duration: 30,
                                        delay: 0,
                                        easing: 'ease-out'
                                    }
                                })}
                                className="w-full bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded"
                            >
                                <option value="none">None</option>
                                <option value="fade">Fade In</option>
                                <option value="slide">Slide Up</option>
                                <option value="scale">Scale Up</option>
                                <option value="bounce">Bounce</option>
                            </select>
                        </div>

                        <div className="mb-3">
                            <label className="text-[9px] text-gray-500 block mb-1">Loop Animation</label>
                            <select
                                value={activeObject.loopAnimation?.type || 'none'}
                                onChange={(e) => updateVisualObject(activeObject.id, {
                                    loopAnimation: {
                                        type: e.target.value as any,
                                        duration: 60,
                                        delay: 0,
                                        easing: 'linear'
                                    }
                                })}
                                className="w-full bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded"
                            >
                                <option value="none">None</option>
                                <option value="pulse">Pulse</option>
                                <option value="shake">Shake</option>
                            </select>
                        </div>

                        <div className="mb-3">
                            <label className="text-[9px] text-gray-500 block mb-1">Exit Animation</label>
                            <select
                                value={activeObject.exitAnimation?.type || 'none'}
                                onChange={(e) => updateVisualObject(activeObject.id, {
                                    exitAnimation: {
                                        type: e.target.value as any,
                                        duration: 30,
                                        delay: 0,
                                        easing: 'ease-in'
                                    }
                                })}
                                className="w-full bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded"
                            >
                                <option value="none">None</option>
                                <option value="fade">Fade Out</option>
                                <option value="scale">Scale Down</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!activeScene) return (
        <div className="flex flex-col h-full items-center justify-center text-gray-400 text-sm">
            <p>No scene selected</p>
        </div>
    );

    return (
        <div className="flex flex-col h-full">
            <div className="panel-header">
                Properties
            </div>
            <div className="p-4 text-gray-400 text-sm">
                <div className="mb-6">
                    <label className="block text-[10px] uppercase font-bold tracking-wider mb-3 text-green-200">Timing (Seconds)</label>
                    <div className="grid grid-cols-2 gap-2 mb-2">
                        <div>
                            <label className="text-[9px] text-gray-500 block mb-1">Start</label>
                            <input
                                type="number"
                                value={(activeScene.start / 30).toFixed(1)}
                                onChange={(e) => {
                                    const val = parseFloat(e.target.value) || 0;
                                    updateSceneTiming(activeScene.id, val * 30, activeScene.end);
                                }}
                                className="w-full bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded focus:border-green-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="text-[9px] text-gray-500 block mb-1">Duration</label>
                            <input
                                type="number"
                                value={((activeScene.end - activeScene.start) / 30).toFixed(1)}
                                onChange={(e) => {
                                    const val = parseFloat(e.target.value) || 1;
                                    updateSceneTiming(activeScene.id, activeScene.start, activeScene.start + (val * 30));
                                }}
                                className="w-full bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded focus:border-green-500 outline-none"
                            />
                        </div>
                    </div>
                </div>

                <div className="mb-6">
                    <label className="block text-[10px] uppercase font-bold tracking-wider mb-3 text-blue-200">Scene Style</label>
                    <div className="bg-[#09090b] rounded-lg p-1 flex gap-1 border border-[#3f3f46]">
                        {(['cinematic', 'typewriter', 'talking-head'] as const).map((style) => (
                            <button
                                key={style}
                                onClick={() => updateScene(activeScene.id, { style })}
                                className={`flex-1 text-[10px] py-2 rounded transition-all uppercase font-medium ${activeScene.style === style
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                                    : 'text-gray-400 hover:bg-[#09090b] hover:text-white'
                                    }`}
                            >
                                {style.replace('-', ' ')}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mb-6">
                    <label className="block text-[10px] uppercase font-bold tracking-wider mb-3 text-purple-200">Camera</label>
                    <div className="grid grid-cols-2 gap-2">
                        {(['static', 'pan', 'zoom'] as const).map((camera) => (
                            <button
                                key={camera}
                                onClick={() => updateScene(activeScene.id, { camera })}
                                className={`text-[10px] py-1.5 rounded transition-all uppercase border ${activeScene.camera === camera
                                    ? 'bg-purple-600 text-white border-purple-500'
                                    : 'bg-[#09090b] border-[#3f3f46] hover:border-purple-500/50'
                                    }`}
                            >
                                {camera}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mb-6">
                    <label className="block text-[10px] uppercase font-bold tracking-wider mb-3 text-orange-200">Text Animation & Style</label>
                    <div className="space-y-3">
                        <select
                            value={activeScene.textAnimation || 'none'}
                            onChange={(e) => updateScene(activeScene.id, { textAnimation: e.target.value as any })}
                            className="w-full bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded focus:border-orange-500 outline-none uppercase"
                        >
                            <option value="none">Animation: None</option>
                            <option value="fade">Fade In</option>
                            <option value="slide">Slide Up</option>
                            <option value="scale">Pop / Scale</option>
                        </select>

                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={activeScene.textColor || '#ffffff'}
                                onChange={(e) => updateScene(activeScene.id, { textColor: e.target.value })}
                                className="w-8 h-8 rounded bg-transparent border-none cursor-pointer"
                            />
                            <div className="flex-1">
                                <label className="text-[9px] text-gray-500 block">Font Size ({(activeScene.fontSize || 100)}px)</label>
                                <input
                                    type="range"
                                    min="40" max="200" step="10"
                                    value={activeScene.fontSize || 100}
                                    onChange={(e) => updateScene(activeScene.id, { fontSize: parseInt(e.target.value) })}
                                    className="w-full accent-orange-500 h-1 bg-[#27272a] rounded-lg appearance-none cursor-pointer"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mb-4">
                    <label className="block text-[10px] uppercase font-bold tracking-wider mb-3 text-purple-400">Background AI</label>
                    <div className="flex gap-2 mb-2">
                        <input
                            placeholder="Describe background..."
                            className="bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded flex-1 outline-none focus:border-yellow-500"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    // Trigger generation
                                }
                            }}
                            id={`bg-prompt-${activeScene.id}`}
                        />
                        <button
                            onClick={async () => {
                                const input = document.getElementById(`bg-prompt-${activeScene.id}`) as HTMLInputElement;
                                if (!input.value) return;

                                const btn = document.getElementById('gen-btn') as HTMLButtonElement;
                                const originalText = btn.innerText;
                                btn.innerText = "Generating...";
                                btn.disabled = true;

                                try {
                                    const res = await fetch('/api/media', {
                                        method: 'POST',
                                        body: JSON.stringify({ prompt: input.value, type: 'image' })
                                    });
                                    const data = await res.json();
                                    if (data.url) {
                                        updateScene(activeScene.id, {
                                            backgroundImage: data.url,
                                            background: 'image'
                                        });
                                    }
                                } catch (e) {
                                    console.error(e);
                                } finally {
                                    btn.innerText = originalText;
                                    btn.disabled = false;
                                }
                            }}
                            id="gen-btn"
                            className="bg-yellow-600/20 text-purple-400 border border-yellow-600/50 px-3 rounded text-[10px] hover:bg-yellow-600 hover:text-white transition-colors uppercase font-bold"
                        >
                            Gen
                        </button>
                    </div>


                    {activeScene.backgroundImage ? (
                        <div className="h-24 bg-[#09090b] rounded-lg border border-[#3f3f46] relative overflow-hidden group">
                            <img src={activeScene.backgroundImage} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                                onClick={() => updateScene(activeScene.id, { backgroundImage: "", background: 'color' })}
                            >
                                <span className="text-[9px] text-red-400 cursor-pointer font-bold">REMOVE</span>
                            </div>
                        </div>
                    ) : (
                        <div className="h-24 bg-[#09090b] rounded-lg border border-[#3f3f46] border-dashed flex items-center justify-center hover:border-yellow-500 cursor-pointer transition-colors group">
                            <span className="text-xs group-hover:text-yellow-400">No Image</span>
                        </div>
                    )}
                </div>

                {activeScene.style === 'typewriter' && (
                    <div className="mb-4 pt-4 border-t border-[#3f3f46]">
                        <label className="block text-[10px] uppercase font-bold tracking-wider mb-3 text-green-200">Terminal Settings</label>

                        <div className="mb-3">
                            <div className="flex justify-between mb-1">
                                <label className="text-[9px] text-gray-500">Typing Speed</label>
                                <span className="text-[9px] text-white">{(timeline.typewriter?.speed || 1).toFixed(1)}x</span>
                            </div>
                            <input
                                type="range"
                                min="0.1"
                                max="3.0"
                                step="0.1"
                                value={timeline.typewriter?.speed || 1}
                                onChange={(e) => updateTypewriter({ speed: parseFloat(e.target.value) })}
                                className="w-full accent-green-500 h-1 bg-[#27272a] rounded-lg appearance-none cursor-pointer"
                            />
                        </div>

                        <div className="flex gap-2">
                            {(['block', 'line', 'underscore'] as const).map(cursor => (
                                <button
                                    key={cursor}
                                    onClick={() => updateTypewriter({ cursor })}
                                    className={`flex-1 text-[9px] py-1 rounded border uppercase ${timeline.typewriter?.cursor === cursor
                                        ? 'bg-green-900/40 text-green-400 border-green-500'
                                        : 'bg-[#09090b] border-[#3f3f46] text-gray-500 hover:text-white'
                                        }`}
                                >
                                    {cursor}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const Timeline = () => {
    const { timeline, activeSceneId, setActiveScene, updateSceneTiming, activeVisualObjectId, setActiveVisualObject } = useStore();
    const [dragging, setDragging] = useState<{ id: string, type: 'left' | 'right' | 'move', startX: number, originalStart: number, originalEnd: number } | null>(null);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!dragging) return;

        const timelineWidth = (e.currentTarget as HTMLElement).clientWidth;
        const deltaX = e.clientX - dragging.startX;
        const deltaFrames = (deltaX / timelineWidth) * timeline.durationFrames; // Approximate, assuming full width = duration

        const scene = timeline.scenes.find(s => s.id === dragging.id);
        if (!scene) return;

        let newStart = dragging.originalStart;
        let newEnd = dragging.originalEnd;

        if (dragging.type === 'left') {
            newStart = Math.max(0, Math.min(dragging.originalStart + deltaFrames, dragging.originalEnd - 30)); // Min 1 sec duration
        } else if (dragging.type === 'right') {
            newEnd = Math.min(timeline.durationFrames, Math.max(dragging.originalStart + 30, dragging.originalEnd + deltaFrames));
        }

        updateSceneTiming(dragging.id, Math.round(newStart), Math.round(newEnd));
    };

    const handleMouseUp = () => {
        setDragging(null);
    };

    return (
        <div
            className="flex flex-col h-full bg-[#09090b]"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
        >
            {/* Time Ruler (Visual Only for now) */}
            <div className="h-6 border-b border-[#3f3f46] flex items-center px-4 bg-[#09090b] text-[10px] text-zinc-500 overflow-hidden select-none">
                {Array.from({ length: 20 }).map((_, i) => (
                    <div key={i} className="flex-1 border-l border-[#3f3f46] pl-1">{i * 5}s</div>
                ))}
            </div>

            <div className="flex-1 p-2 overflow-y-auto space-y-2 select-none relative">
                {/* Scene Track */}
                <div className="h-10 relative w-full bg-[#09090b] rounded border border-[#3f3f46] overflow-hidden">
                    {timeline.scenes.map((scene) => (
                        <div
                            key={scene.id}
                            className={`absolute top-0 bottom-0 border-l border-r flex items-center px-2 transition-colors group ${activeSceneId === scene.id
                                ? 'bg-blue-600/20 border-blue-500 z-10'
                                : 'bg-[#27272a] border-[#3f3f46] hover:bg-[#27272a]'
                                }`}
                            style={{
                                left: `${(scene.start / timeline.durationFrames) * 100}%`,
                                width: `${((scene.end - scene.start) / timeline.durationFrames) * 100}%`
                            }}
                            onMouseDown={(e) => {
                                e.stopPropagation();
                                setActiveScene(scene.id);
                            }}
                        >
                            {/* Drag Handle Left */}
                            <div
                                className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-blue-400/50 z-20"
                                onMouseDown={(e) => {
                                    e.stopPropagation();
                                    setDragging({ id: scene.id, type: 'left', startX: e.clientX, originalStart: scene.start, originalEnd: scene.end });
                                }}
                            />

                            <span className={`text-[10px] font-bold truncate select-none pointer-events-none ${activeSceneId === scene.id ? 'text-blue-200' : 'text-gray-500'}`}>
                                SCENE {scene.id}
                            </span>

                            {/* Drag Handle Right */}
                            <div
                                className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-blue-400/50 z-20"
                                onMouseDown={(e) => {
                                    e.stopPropagation();
                                    setDragging({ id: scene.id, type: 'right', startX: e.clientX, originalStart: scene.start, originalEnd: scene.end });
                                }}
                            />
                        </div>
                    ))}
                </div>

                {/* Visual Objects Track */}
                <div className="relative h-8 mt-1 bg-[#27272a]/30 rounded overflow-hidden">
                    {timeline.visualObjects?.map((obj) => (
                        <div
                            key={obj.id}
                            className={`absolute top-1 bottom-1 border border-purple-500/50 rounded flex items-center px-2 cursor-pointer transition-colors ${activeVisualObjectId === obj.id ? 'bg-purple-500/30' : 'bg-purple-500/10 hover:bg-purple-500/20'}`}
                            style={{
                                left: `${(obj.startFrame / timeline.durationFrames) * 100}%`,
                                width: `${(obj.durationFrames / timeline.durationFrames) * 100}%`
                            }}
                            onMouseDown={(e) => {
                                e.stopPropagation();
                                setActiveVisualObject(obj.id);
                            }}
                        >
                            <span className="text-[9px] text-purple-200 truncate select-none pointer-events-none">
                                {obj.type === 'image' ? 'IMG' : obj.type === 'text' ? 'TXT' : obj.type.toUpperCase()}
                            </span>

                            {/* Motion Blocks (Enter/Loop/Exit) */}
                            {/* Motion Blocks (Enter/Loop/Exit) */}
                            {obj.enterAnimation && obj.enterAnimation.type !== 'none' && (
                                <div className="absolute left-0 top-0 bottom-0 bg-green-400/30" style={{ width: `${(obj.enterAnimation.duration / obj.durationFrames) * 100}%` }} />
                            )}
                            {obj.loopAnimation && obj.loopAnimation.type !== 'none' && (
                                <div className="absolute top-0 bottom-0 bg-blue-400/10" style={{
                                    left: `${(obj.enterAnimation?.duration || 0) / obj.durationFrames * 100}%`,
                                    right: `${(obj.exitAnimation?.duration || 0) / obj.durationFrames * 100}%`
                                }} />
                            )}
                            {obj.exitAnimation && obj.exitAnimation.type !== 'none' && (
                                <div className="absolute right-0 top-0 bottom-0 bg-red-400/30" style={{ width: `${(obj.exitAnimation.duration / obj.durationFrames) * 100}%` }} />
                            )}

                            {/* Keyframe Markers */}
                            {obj.keyframes && Object.values(obj.keyframes).flat().map((kf, i) => (
                                <div
                                    key={i}
                                    className="absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white rotate-45 border border-black z-30 shadow-sm"
                                    style={{
                                        left: `${(kf.frame / obj.durationFrames) * 100}%`
                                    }}
                                    title={`Keyframe at frame ${kf.frame}`}
                                />
                            ))}
                        </div>
                    ))}
                    {(!timeline.visualObjects || timeline.visualObjects.length === 0) && (
                        <div className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-600 italic pointer-events-none">
                            No visual objects
                        </div>
                    )}
                </div>
            </div>

            {/* Audio Tracks Timeline */}
            <div className="relative h-8 mt-1 bg-[#27272a]/30 rounded overflow-hidden">
                {timeline.audioTracks.map((track, i) => (
                    <div
                        key={track.id}
                        className="absolute top-1 bottom-1 bg-green-500/20 border border-green-500/50 rounded flex items-center px-2 cursor-pointer hover:bg-green-500/30 transition-colors"
                        style={{
                            left: `${(track.startFrame / timeline.durationFrames) * 100}%`,
                            width: `${((track.durationFrames || 300) / timeline.durationFrames) * 100}%`,
                            minWidth: '4px'
                        }}
                        title={track.file}
                    >
                        <Music size={10} className="text-green-400 mr-2 flex-shrink-0" />
                        <span className="text-[9px] text-green-200 truncate select-none">
                            {track.file.split('/').pop()}
                        </span>
                    </div>
                ))}
                {timeline.audioTracks.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-600 italic pointer-events-none">
                        No audio tracks
                    </div>
                )}
            </div>
        </div>
    );
};

export default function Studio() {
    const { activeSidebarTab, setActiveSidebarTab, activeSceneId, setActiveScene, updateScene, updateTypewriter, addAudioTrack, updateAudioTrack, removeAudioTrack, addVisualObject, activeVisualObjectId, setActiveVisualObject, updateVisualObject, removeVisualObject, setDimensions, setDuration, timeline, updateGlobalEffect } = useStore();

    return (
        <div className={styles.container}>
            {/* Main Sidebar */}
            <div className={styles.sidebar}>
                <div className="h-16 flex items-center justify-center border-b border-[#3f3f46] mb-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">R</div>
                </div>
                <SidebarItem icon={LayoutPanelLeft} id="layers" active={activeSidebarTab === 'layers'} onClick={() => setActiveSidebarTab('layers')} />
                <SidebarItem icon={Type} id="text" active={activeSidebarTab === 'text'} onClick={() => setActiveSidebarTab('text')} />
                <SidebarItem icon={Box} id="media" active={activeSidebarTab === 'media'} onClick={() => setActiveSidebarTab('media')} />
                <SidebarItem icon={Music} id="audio" active={activeSidebarTab === 'audio'} onClick={() => setActiveSidebarTab('audio')} />
                <div className="h-px bg-[#27272a] my-2 mx-4" />
                <SidebarItem icon={Sparkles} id="agent" active={activeSidebarTab === 'agent'} onClick={() => setActiveSidebarTab('agent')} />
                <SidebarItem icon={Download} id="export" active={activeSidebarTab === 'export'} onClick={() => setActiveSidebarTab('export')} />
                <SidebarItem icon={Type} id="subtitles" active={activeSidebarTab === 'subtitles'} onClick={() => setActiveSidebarTab('subtitles')} />
                <SidebarItem icon={Sparkles} id="effects" active={activeSidebarTab === 'effects'} onClick={() => setActiveSidebarTab('effects')} />
                <div className="flex-grow" />
                <SidebarItem icon={Settings} id="settings" active={activeSidebarTab === 'settings'} onClick={() => setActiveSidebarTab('settings')} />

                {/* Legacy Features */}
                <div className="w-8 h-[1px] bg-gray-700 my-2 mx-auto" />
                <SidebarItem icon={Box} id="shapes" active={activeSidebarTab === 'shapes'} onClick={() => setActiveSidebarTab('shapes')} />
                <SidebarItem icon={Sparkles} id="emojis" active={activeSidebarTab === 'emojis'} onClick={() => setActiveSidebarTab('emojis')} />
            </div>

            {/* Left Panel: Content Switches based on Tab */}
            <div className={styles.leftPanel}>
                {activeSidebarTab === 'text' && <ScriptEditor />}
                {activeSidebarTab === 'agent' && <AgentPanel />}
                {activeSidebarTab === 'export' && <ExportPanel />}
                {activeSidebarTab === 'layers' && (
                    <div className="p-4 text-gray-400 text-sm">
                        <h3 className="text-white font-bold mb-4">Layers</h3>

                        {/* Audio Layer (Global) */}
                        <div className="mb-4">
                            <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Audio Track</h4>
                            {timeline.audioTracks.length === 0 ? (
                                <p className="text-xs italic opacity-50">No audioTracks</p>
                            ) : (
                                <div className="space-y-1">
                                    {timeline.audioTracks.map((track, i) => (
                                        <div key={i} className="bg-[#27272a] p-2 rounded border border-[#3f3f46] flex items-center justify-between">
                                            <div className="flex items-center gap-2 overflow-hidden">
                                                <Music size={10} className="text-green-400" />
                                                <span className="truncate text-xs">{track.file.split('/').pop() || 'Untitled Track'}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Active Scene Layers */}
                        {activeSceneId ? (
                            <div>
                                <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Active Scene Layers</h4>
                                <div className="space-y-2">
                                    {/* Text Layer */}
                                    <div className="bg-[#27272a] p-2 rounded border border-[#3f3f46] flex items-center gap-2 hover:border-blue-500 cursor-pointer"
                                        onClick={() => setActiveSidebarTab('text')}>
                                        <Type size={12} className="text-orange-400" />
                                        <span className="text-xs">Scene Text ({timeline.words.filter(w => w.startFrame >= (timeline.scenes.find(s => s.id === activeSceneId)?.start || 0) && w.endFrame <= (timeline.scenes.find(s => s.id === activeSceneId)?.end || 0)).length} words)</span>
                                    </div>

                                    {/* Background Layer */}
                                    <div className="bg-[#27272a] p-2 rounded border border-[#3f3f46] flex items-center gap-2 hover:border-blue-500 cursor-pointer"
                                        onClick={() => { /* Focus inspector */ }}
                                    >
                                        <Box size={12} className="text-blue-400" />
                                        <span className="text-xs">
                                            Background: {timeline.scenes.find(s => s.id === activeSceneId)?.background === 'image' ? 'Image' : 'Solid Color'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <p className="text-xs italic opacity-50">Select a scene to view layers</p>
                        )}
                    </div>
                )}
                {activeSidebarTab === 'media' && (
                    <div className="p-4 text-gray-400 text-sm h-full flex flex-col">
                        <div className="mb-4">
                            <h3 className="text-white font-bold mb-2">Media Library</h3>
                            <div className="relative">
                                <Search size={12} className="absolute left-3 top-2.5 text-gray-500" />
                                <input
                                    type="text"
                                    placeholder="Search Unsplash..."
                                    className="w-full bg-[#09090b] border border-[#3f3f46] rounded-lg pl-8 p-2 text-xs text-white focus:border-blue-500 outline-none"
                                />
                            </div>
                        </div>

                        <label className="flex items-center justify-center gap-2 w-full cursor-pointer bg-blue-600/10 hover:bg-blue-600/20 border border-blue-600/30 border-dashed text-blue-400 py-3 rounded-lg text-xs font-bold transition-all mb-4 group">
                            <Upload size={14} className="group-hover:scale-110 transition-transform" />
                            <span>Upload Media</span>
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        if (activeSceneId) {
                                            const url = URL.createObjectURL(file);
                                            updateScene(activeSceneId, { background: 'image', backgroundImage: url });
                                        } else {
                                            const confirmFirst = confirm("No scene selected. Apply to the first scene?");
                                            if (confirmFirst && timeline.scenes.length > 0) {
                                                const url = URL.createObjectURL(file);
                                                updateScene(timeline.scenes[0].id, { background: 'image', backgroundImage: url });
                                                setActiveScene(timeline.scenes[0].id);
                                            }
                                        }
                                    }
                                }}
                            />
                        </label>

                        <div className="flex-1 overflow-y-auto pr-1">
                            <h4 className="text-[10px] uppercase font-bold text-gray-500 mb-3 tracking-wider">Stock Images</h4>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { url: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&h=400&fit=crop", name: "Abstract" },
                                    { url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=400&fit=crop", name: "Space" },
                                    { url: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=400&h=400&fit=crop", name: "Nature" },
                                    { url: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=400&h=400&fit=crop", name: "Dark" },
                                    { url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&h=400&fit=crop", name: "Liquid" },
                                    { url: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&h=400&fit=crop", name: "Cyber" }
                                ].map((item, i) => (
                                    <div
                                        key={i}
                                        onClick={() => {
                                            if (activeSceneId) {
                                                updateScene(activeSceneId, { background: 'image', backgroundImage: item.url });
                                            } else {
                                                // If no scene active, hint user or apply to first
                                                alert("Please select a scene in the timeline first!");
                                            }
                                        }}
                                        className="group relative aspect-square bg-[#27272a] rounded-lg overflow-hidden cursor-pointer border border-[#3f3f46] hover:border-blue-500 transition-all"
                                    >
                                        <img src={item.url} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <span className="text-[10px] text-white font-bold bg-blue-600 px-2 py-1 rounded-full">APPLY</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
                {activeSidebarTab === 'audio' && (
                    <div className="p-4 text-gray-400 text-sm">
                        <h3 className="text-white font-bold mb-4">Audio Stems</h3>

                        <label className="flex items-center justify-center gap-2 w-full cursor-pointer bg-green-600/10 hover:bg-green-600/20 border border-green-600/30 border-dashed text-green-400 py-3 rounded-lg text-xs font-bold transition-all mb-6 group">
                            <Upload size={14} className="group-hover:scale-110 transition-transform" />
                            <span>Upload Audio</span>
                            <input
                                type="file"
                                accept="audio/*"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        const url = URL.createObjectURL(file);
                                        addAudioTrack({
                                            id: "", // uuid generated in store
                                            type: 'music',
                                            file: url,
                                            startFrame: 0,
                                            volume: 0.8,
                                            durationFrames: 300 // default duration 10s
                                        });
                                    }
                                }}
                            />
                        </label>

                        {/* Active Audio Tracks Editor */}
                        <div className="mb-6 border-b border-[#3f3f46] pb-6">
                            <h4 className="text-[10px] uppercase font-bold text-gray-500 mb-3 tracking-wider">Active Tracks</h4>
                            {timeline.audioTracks.length === 0 ? (
                                <p className="text-xs italic opacity-50">No audio tracks added</p>
                            ) : (
                                <div className="space-y-4">
                                    {timeline.audioTracks.map((track) => (
                                        <div key={track.id} className="bg-[#09090b] p-3 rounded border border-[#3f3f46]">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2 overflow-hidden">
                                                    <Music size={12} className="text-green-400" />
                                                    <span className="truncate text-xs text-white">{track.file.split('/').pop()}</span>
                                                </div>
                                                <button
                                                    onClick={() => removeAudioTrack(track.id)}
                                                    className="text-[9px] text-red-400 hover:text-red-300 font-bold"
                                                >
                                                    DEL
                                                </button>
                                            </div>

                                            {/* Volume Slider */}
                                            <div className="mb-2">
                                                <div className="flex justify-between text-[9px] mb-1">
                                                    <span>Volume</span>
                                                    <span>{Math.round((track.volume || 1) * 100)}%</span>
                                                </div>
                                                <input
                                                    type="range" min="0" max="1" step="0.1"
                                                    value={track.volume ?? 1}
                                                    onChange={(e) => updateAudioTrack(track.id, { volume: parseFloat(e.target.value) })}
                                                    className="w-full h-1 bg-[#27272a] rounded-lg appearance-none cursor-pointer accent-green-500"
                                                />
                                            </div>

                                            {/* Duration Control */}
                                            <div className="mb-2">
                                                <label className="text-[9px] block text-gray-500 mb-1">Duration (frames)</label>
                                                <input
                                                    type="number"
                                                    value={track.durationFrames || 300}
                                                    onChange={(e) => updateAudioTrack(track.id, { durationFrames: parseInt(e.target.value) })}
                                                    className="w-full bg-[#09090b] border border-[#3f3f46] text-[9px] text-white p-1 rounded"
                                                />
                                            </div>

                                            {/* Fades */}
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <label className="text-[9px] block text-gray-500">Fade In (frames)</label>
                                                    <input
                                                        type="number"
                                                        value={track.fadeInFrames || 0}
                                                        onChange={(e) => updateAudioTrack(track.id, { fadeInFrames: parseInt(e.target.value) })}
                                                        className="w-full bg-[#09090b] border border-[#3f3f46] text-[9px] text-white p-1 rounded"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[9px] block text-gray-500">Fade Out</label>
                                                    <input
                                                        type="number"
                                                        value={track.fadeOutFrames || 0}
                                                        onChange={(e) => updateAudioTrack(track.id, { fadeOutFrames: parseInt(e.target.value) })}
                                                        className="w-full bg-[#09090b] border border-[#3f3f46] text-[9px] text-white p-1 rounded"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <h3 className="text-white font-bold mb-4">Stock Library</h3>
                        <div className="space-y-2">
                            {[
                                { name: 'Both of Us', file: '/audio/both-of-us.mp3' },
                                { name: 'Epic Cinematic', file: '/audio/epic-cinematic-trailer.mp3' },
                                { name: 'Everything Feels New', file: '/audio/everything-feels-new.mp3' },
                                { name: 'Inspirational', file: '/audio/inspirational-background.mp3' },
                                { name: 'Lo-Fi Chill', file: '/audio/lofi.mp3' },
                                { name: 'Stomping Rock', file: '/audio/stomping-rock.mp3' },
                                { name: 'Podcast Intro', file: '/audio/the-podcast-intro.mp3' },
                                { name: 'Tropical Summer', file: '/audio/tropical-summer-music.mp3' }
                            ].map((track, i) => (
                                <div
                                    key={i}
                                    className="bg-[#27272a] p-3 rounded border border-[#3f3f46] flex items-center justify-between cursor-pointer hover:bg-[#27272a] group"
                                    onClick={() => {
                                        addAudioTrack({
                                            id: "", // uuid generated in store
                                            type: 'music',
                                            file: track.file,
                                            startFrame: 0,
                                            volume: 0.8,
                                            durationFrames: 300 // default duration
                                        });
                                        const btn = document.getElementById(`add-audio-${i}`);
                                        if (btn) {
                                            const originalText = btn.innerText;
                                            btn.innerText = "ADDED";
                                            setTimeout(() => btn.innerText = "", 1000);
                                        }
                                    }}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-6 h-6 bg-green-900/50 rounded-full flex items-center justify-center text-green-400">
                                            <Music size={12} />
                                        </div>
                                        <span>{track.name}</span>
                                    </div>
                                    <span id={`add-audio-${i}`} className="text-[9px] text-green-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity">ADD +</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                {activeSidebarTab === 'settings' && (
                    <div className="p-4 text-gray-400 text-sm">
                        <h3 className="text-white font-bold mb-4">Settings</h3>

                        <div className="mb-6">
                            <label className="text-[10px] uppercase font-bold text-gray-500 mb-3 tracking-wider block">Resolution & Aspect Ratio</label>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={() => setDimensions(1080, 1920)}
                                    className={`p-3 rounded border flex flex-col items-center gap-2 transition-all ${timeline.width === 1080 && timeline.height === 1920 ? 'bg-blue-600 border-blue-500 text-white' : 'bg-[#27272a] border-[#3f3f46] hover:border-gray-500'}`}
                                >
                                    <div className="w-4 h-7 border-2 border-current rounded-sm" />
                                    <div className="text-center">
                                        <div className="text-xs font-bold">Portrait</div>
                                        <div className="text-[9px] opacity-70">1080x1920 (9:16)</div>
                                    </div>
                                </button>
                                <button
                                    onClick={() => setDimensions(1920, 1080)}
                                    className={`p-3 rounded border flex flex-col items-center gap-2 transition-all ${timeline.width === 1920 && timeline.height === 1080 ? 'bg-blue-600 border-blue-500 text-white' : 'bg-[#27272a] border-[#3f3f46] hover:border-gray-500'}`}
                                >
                                    <div className="w-7 h-4 border-2 border-current rounded-sm" />
                                    <div className="text-center">
                                        <div className="text-xs font-bold">Landscape</div>
                                        <div className="text-[9px] opacity-70">1920x1080 (16:9)</div>
                                    </div>
                                </button>
                                <button
                                    onClick={() => setDimensions(1080, 1080)}
                                    className={`p-3 rounded border flex flex-col items-center gap-2 transition-all ${timeline.width === 1080 && timeline.height === 1080 ? 'bg-blue-600 border-blue-500 text-white' : 'bg-[#27272a] border-[#3f3f46] hover:border-gray-500'}`}
                                >
                                    <div className="w-5 h-5 border-2 border-current rounded-sm" />
                                    <div className="text-center">
                                        <div className="text-xs font-bold">Square</div>
                                        <div className="text-[9px] opacity-70">1080x1080 (1:1)</div>
                                    </div>
                                </button>
                                <button
                                    onClick={() => setDimensions(1080, 1350)}
                                    className={`p-3 rounded border flex flex-col items-center gap-2 transition-all ${timeline.width === 1080 && timeline.height === 1350 ? 'bg-blue-600 border-blue-500 text-white' : 'bg-[#27272a] border-[#3f3f46] hover:border-gray-500'}`}
                                >
                                    <div className="w-5 h-6 border-2 border-current rounded-sm" />
                                    <div className="text-center">
                                        <div className="text-xs font-bold">Post</div>
                                        <div className="text-[9px] opacity-70">1080x1350 (4:5)</div>
                                    </div>
                                </button>
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="text-[10px] uppercase font-bold text-gray-500 mb-3 tracking-wider block">Duration</label>
                            <div className="flex items-center gap-2 bg-[#27272a] border border-[#3f3f46] rounded p-2">
                                <input
                                    type="number"
                                    value={timeline.durationFrames / 30}
                                    onChange={(e) => setDuration(parseFloat(e.target.value) * 30)}
                                    className="bg-transparent text-white outline-none w-full text-sm"
                                />
                                <span className="text-xs text-gray-500">sec</span>
                            </div>
                        </div>
                    </div>
                )}

                {activeSidebarTab === 'shapes' && (
                    <div className="p-4 text-gray-400 text-sm h-full overflow-y-auto">
                        <h3 className="text-white font-bold mb-4">Shapes</h3>
                        <div className="grid grid-cols-4 gap-2">
                            {[
                                'circle', 'square', 'rectangle', 'triangle', 'hexagon', 'polygon',
                                'star', 'burst', 'heart', 'arrow', 'cloud', 'lightning',
                                'speech-bubble', 'cross', 'check-circle'
                            ].map((shape) => (
                                <div
                                    key={shape}
                                    onClick={() => addVisualObject({
                                        id: "",
                                        type: 'shape',
                                        file: `/shapes/${shape}.svg`,
                                        x: 50, y: 50,
                                        width: 20, height: 20,
                                        rotation: 0,
                                        opacity: 1,
                                        startFrame: 0,
                                        durationFrames: 300
                                    })}
                                    className="aspect-square bg-[#27272a] border border-[#3f3f46] hover:border-blue-500 rounded p-2 flex items-center justify-center cursor-pointer transition-all hover:bg-[#27272a]"
                                    title={shape}
                                >
                                    <img src={`/shapes/${shape}.svg`} className="w-full h-full object-contain invert" />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeSidebarTab === 'emojis' && (
                    <div className="p-4 text-gray-400 text-sm h-full overflow-y-auto">
                        <h3 className="text-white font-bold mb-4">Emojis Library</h3>
                        <div className="grid grid-cols-5 gap-2">
                            {[
                                // FACES & EMOTIONS
                                { hex: '1f600', name: 'grin' }, { hex: '1f602', name: 'laugh' }, { hex: '1f609', name: 'wink' },
                                { hex: '1f60d', name: 'love' }, { hex: '1f618', name: 'kiss' }, { hex: '1f92a', name: 'zany' },
                                { hex: '1f914', name: 'think' }, { hex: '1f928', name: 'eyebrow' }, { hex: '1f610', name: 'neutral' },
                                { hex: '1f612', name: 'unamused' }, { hex: '1f644', name: 'rolling_eyes' }, { hex: '1f624', name: 'triumph' },
                                { hex: '1f621', name: 'angry' }, { hex: '1f92c', name: 'cursing' }, { hex: '1f631', name: 'scream' },
                                { hex: '1f62d', name: 'sob' }, { hex: '1f637', name: 'mask' }, { hex: '1f92f', name: 'mindblown' },
                                { hex: '1f60e', name: 'sunglasses' }, { hex: '1f913', name: 'nerd' }, { hex: '1f921', name: 'clown' },
                                { hex: '1f47b', name: 'ghost' }, { hex: '1f480', name: 'skull' }, { hex: '1f47d', name: 'alien' },
                                { hex: '1f916', name: 'robot' }, { hex: '1f4a9', name: 'poop' },

                                // PEOPLE & BODY
                                { hex: '1f44b', name: 'wave' }, { hex: '1f91a', name: 'raised_back' }, { hex: '1f596', name: 'vulcan' },
                                { hex: '1f44c', name: 'ok_hand' }, { hex: '1f90f', name: 'pinch' }, { hex: '270c', name: 'peace' },
                                { hex: '1f91e', name: 'crossed' }, { hex: '1f91f', name: 'love_you' }, { hex: '1f918', name: 'rock' },
                                { hex: '1f44d', name: 'thumbsup' }, { hex: '1f44e', name: 'thumbsdown' }, { hex: '1f44a', name: 'punch' },
                                { hex: '1f44f', name: 'clap' }, { hex: '1f64c', name: 'hands_up' }, { hex: '1f91d', name: 'handshake' },
                                { hex: '1f64f', name: 'pray' }, { hex: '1f4aa', name: 'flex' }, { hex: '1f440', name: 'eyes' },
                                { hex: '1f9e0', name: 'brain' }, { hex: '1f9ec', name: 'bone' }, { hex: '1f485', name: 'nail_polish' },

                                // ANIMALS
                                { hex: '1f436', name: 'dog' }, { hex: '1f431', name: 'cat' }, { hex: '1f42d', name: 'mouse' },
                                { hex: '1f439', name: 'hamster' }, { hex: '1f430', name: 'rabbit' }, { hex: '1f98a', name: 'fox' },
                                { hex: '1f43b', name: 'bear' }, { hex: '1f43c', name: 'panda' }, { hex: '1f981', name: 'lion' },
                                { hex: '1f42f', name: 'tiger' }, { hex: '1f434', name: 'horse' }, { hex: '1f984', name: 'unicorn' },
                                { hex: '1f414', name: 'chicken' }, { hex: '1f986', name: 'duck' }, { hex: '1f989', name: 'owl' },
                                { hex: '1f438', name: 'frog' }, { hex: '1f988', name: 'shark' }, { hex: '1f419', name: 'octopus' },
                                { hex: '1f98b', name: 'butterfly' }, { hex: '1f41d', name: 'bee' }, { hex: '1f577', name: 'spider' },

                                // FOOD
                                { hex: '1f34e', name: 'apple' }, { hex: '1f34c', name: 'banana' }, { hex: '1f349', name: 'watermelon' },
                                { hex: '1f347', name: 'grapes' }, { hex: '1f353', name: 'strawberry' }, { hex: '1f951', name: 'avocado' },
                                { hex: '1f954', name: 'potato' }, { hex: '1f955', name: 'carrot' }, { hex: '1f33d', name: 'corn' },
                                { hex: '1f355', name: 'pizza' }, { hex: '1f354', name: 'burger' }, { hex: '1f32d', name: 'hotdog' },
                                { hex: '1f35f', name: 'fries' }, { hex: '1f32e', name: 'taco' }, { hex: '1f37f', name: 'popcorn' },
                                { hex: '1f382', name: 'cake' }, { hex: '1f369', name: 'donut' }, { hex: '1f366', name: 'ice_cream' },
                                { hex: '1f37a', name: 'beer' }, { hex: '1f377', name: 'wine' }, { hex: '2615', name: 'coffee' },

                                // NATURE
                                { hex: '1f30d', name: 'earth' }, { hex: '1f319', name: 'moon' }, { hex: '2600', name: 'sun' },
                                { hex: '2b50', name: 'star' }, { hex: '26a1', name: 'zap' }, { hex: '1f525', name: 'fire' },
                                { hex: '1f4a7', name: 'droplet' }, { hex: '2728', name: 'sparkles' }, { hex: '1f308', name: 'rainbow' },
                                { hex: '1f332', name: 'tree' }, { hex: '1f335', name: 'cactus' }, { hex: '1f33b', name: 'sunflower' },
                                { hex: '1f339', name: 'rose' }, { hex: '1f340', name: 'clover' }, { hex: '1f341', name: 'maple' },

                                // OBJECTS & SYMBOLS
                                { hex: '1f4bb', name: 'laptop' }, { hex: '1f4f1', name: 'phone' }, { hex: '1f4f7', name: 'camera' },
                                { hex: '1f3a5', name: 'movie' }, { hex: '1f399', name: 'mic' }, { hex: '1f3a7', name: 'headphones' },
                                { hex: '1f3ae', name: 'game' }, { hex: '1f4b0', name: 'money' }, { hex: '1f4b3', name: 'card' },
                                { hex: '1f48e', name: 'gem' }, { hex: '1f528', name: 'hammer' }, { hex: '1f527', name: 'wrench' },
                                { hex: '1f529', name: 'nut_bolt' }, { hex: '1f511', name: 'key' }, { hex: '1f512', name: 'lock' },
                                { hex: '1f680', name: 'rocket' }, { hex: '1f697', name: 'car' }, { hex: '1f6a8', name: 'police' },
                                { hex: '1f691', name: 'ambulance' }, { hex: '2708', name: 'plane' }, { hex: '2693', name: 'anchor' },
                                { hex: '1f6a6', name: 'traffic_light' }, { hex: '1f6a7', name: 'construction' }, { hex: '1f389', name: 'party' },
                                { hex: '1f381', name: 'gift' }, { hex: '1f388', name: 'balloon' }, { hex: '1f947', name: 'medal' },
                                { hex: '1f3c6', name: 'trophy' }, { hex: '2705', name: 'check' }, { hex: '274c', name: 'cross' },
                                { hex: '2753', name: 'question' }, { hex: '2757', name: 'exclamation' }, { hex: '26a0', name: 'warning' },
                                { hex: '1f6d1', name: 'stop' }, { hex: '1f4af', name: '100' }, { hex: '2764', name: 'heart_red' },
                                { hex: '1f9e1', name: 'heart_orange' }, { hex: '1f49b', name: 'heart_yellow' }, { hex: '1f49a', name: 'heart_green' },
                                { hex: '1f499', name: 'heart_blue' }, { hex: '1f49c', name: 'heart_purple' }, { hex: '1f5a4', name: 'heart_black' },
                                { hex: '1f494', name: 'broken_heart' }, { hex: '1f4a4', name: 'zzz' }, { hex: '1f4a5', name: 'collision' },
                                { hex: '1f4a2', name: 'anger' }, { hex: '1f4a6', name: 'sweat' }, { hex: '1f4a8', name: 'dash' }
                            ].map((item) => (
                                <div
                                    key={item.name + item.hex}
                                    onClick={() => addVisualObject({
                                        id: "",
                                        type: 'emoji',
                                        file: `https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/${item.hex}.png`,
                                        x: 50, y: 50,
                                        width: 10, height: 10,
                                        rotation: 0,
                                        opacity: 1,
                                        startFrame: 0,
                                        durationFrames: 300
                                    })}
                                    className="aspect-square bg-[#27272a] border border-[#3f3f46] hover:border-blue-500 rounded p-1 flex items-center justify-center cursor-pointer transition-all hover:bg-[#27272a] group"
                                    title={item.name}
                                >
                                    <img
                                        src={`https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/${item.hex}.png`}
                                        className="w-full h-full object-contain transform group-hover:scale-110 transition-transform"
                                        loading="lazy"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                {activeSidebarTab === 'subtitles' && (
                    <div className="p-4 text-gray-400 text-sm h-full overflow-y-auto">
                        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                            <Type size={16} className="text-blue-400" />
                            Subtitle Settings
                        </h3>

                        <div className="bg-[#27272a] border border-[#3f3f46] rounded p-4 mb-4">
                            <div className="flex items-center justify-between mb-4">
                                <label className="font-bold text-white">Enable Typewriter</label>
                                <input
                                    type="checkbox"
                                    checked={timeline.typewriter.enabled}
                                    onChange={(e) => updateTypewriter({ enabled: e.target.checked })}
                                    className="accent-blue-500"
                                />
                            </div>

                            <div className="mb-4">
                                <label className="text-[9px] text-gray-500 block mb-1">Cursor Style</label>
                                <select
                                    className="w-full bg-[#09090b] border border-[#3f3f46] text-[10px] text-white p-2 rounded"
                                    value={timeline.typewriter.cursor}
                                    onChange={(e) => updateTypewriter({ cursor: e.target.value as any })}
                                >
                                    <option value="block">Block █</option>
                                    <option value="line">Line |</option>
                                    <option value="underscore">Underscore _</option>
                                </select>
                            </div>

                            <div className="mb-4">
                                <label className="text-[9px] text-gray-500 block mb-1">Typing Speed</label>
                                <input
                                    type="range" min="1" max="100"
                                    value={timeline.typewriter.speed}
                                    onChange={(e) => updateTypewriter({ speed: parseInt(e.target.value) })}
                                    className="w-full accent-blue-500"
                                />
                            </div>
                        </div>

                        <div className="bg-[#27272a] border border-[#3f3f46] rounded p-4">
                            <h4 className="text-[10px] uppercase font-bold text-gray-500 mb-3">Styles</h4>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    className={`p-2 border rounded text-xs ${timeline.typewriter.style === 'cinematic' ? 'bg-blue-900 border-blue-500' : 'border-[#3f3f46] hover:border-gray-500'}`}
                                    onClick={() => updateTypewriter({ style: 'cinematic' })}
                                >
                                    Cinematic
                                </button>
                                <button
                                    className={`p-2 border rounded text-xs ${timeline.typewriter.style === 'terminal' ? 'bg-blue-900 border-blue-500' : 'border-[#3f3f46] hover:border-gray-500'}`}
                                    onClick={() => updateTypewriter({ style: 'terminal' })}
                                >
                                    Terminal
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {activeSidebarTab === 'effects' && (
                    <div className="p-4 text-gray-400 text-sm h-full overflow-y-auto">
                        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                            <Sparkles size={16} className="text-purple-400" />
                            Visual Effects
                        </h3>

                        {/* Film Grain */}
                        <div className="bg-[#27272a] border border-[#3f3f46] rounded p-4 mb-4">
                            <div className="flex items-center justify-between mb-2">
                                <label className="font-bold text-white">Film Grain</label>
                                <input
                                    type="checkbox"
                                    checked={timeline.globalEffects?.find(e => e.type === 'grain')?.enabled || false}
                                    onChange={(e) => updateGlobalEffect('grain', { enabled: e.target.checked })}
                                    className="accent-purple-500"
                                />
                            </div>
                            <div className="text-xs mb-2">Adds cinematic noise texture</div>
                            {timeline.globalEffects?.find(e => e.type === 'grain')?.enabled && (
                                <input
                                    type="range" min="0" max="1" step="0.1"
                                    value={timeline.globalEffects?.find(e => e.type === 'grain')?.intensity || 0}
                                    onChange={(e) => updateGlobalEffect('grain', { intensity: parseFloat(e.target.value) })}
                                    className="w-full accent-purple-500"
                                />
                            )}
                        </div>

                        {/* Vignette */}
                        <div className="bg-[#27272a] border border-[#3f3f46] rounded p-4 mb-4">
                            <div className="flex items-center justify-between mb-2">
                                <label className="font-bold text-white">Vignette</label>
                                <input
                                    type="checkbox"
                                    checked={timeline.globalEffects?.find(e => e.type === 'vignette')?.enabled || false}
                                    onChange={(e) => updateGlobalEffect('vignette', { enabled: e.target.checked })}
                                    className="accent-purple-500"
                                />
                            </div>
                            <div className="text-xs mb-2">Darkens edges for focus</div>
                            {timeline.globalEffects?.find(e => e.type === 'vignette')?.enabled && (
                                <input
                                    type="range" min="0" max="1" step="0.1"
                                    value={timeline.globalEffects?.find(e => e.type === 'vignette')?.intensity || 0}
                                    onChange={(e) => updateGlobalEffect('vignette', { intensity: parseFloat(e.target.value) })}
                                    className="w-full accent-purple-500"
                                />
                            )}
                        </div>

                        {/* Chromatic Aberration */}
                        <div className="bg-[#27272a] border border-[#3f3f46] rounded p-4 mb-4">
                            <div className="flex items-center justify-between mb-2">
                                <label className="font-bold text-white">Chromatic</label>
                                <input
                                    type="checkbox"
                                    checked={timeline.globalEffects?.find(e => e.type === 'chromatic-aberration')?.enabled || false}
                                    onChange={(e) => updateGlobalEffect('chromatic-aberration', { enabled: e.target.checked })}
                                    className="accent-purple-500"
                                />
                            </div>
                            <div className="text-xs mb-2">RGB Split / Glitch feel</div>
                            {timeline.globalEffects?.find(e => e.type === 'chromatic-aberration')?.enabled && (
                                <input
                                    type="range" min="0" max="1" step="0.1"
                                    value={timeline.globalEffects?.find(e => e.type === 'chromatic-aberration')?.intensity || 0}
                                    onChange={(e) => updateGlobalEffect('chromatic-aberration', { intensity: parseFloat(e.target.value) })}
                                    className="w-full accent-purple-500"
                                />
                            )}
                        </div>

                    </div>
                )}
            </div>

            {/* Center Panel: Preview */}
            <div className={styles.centerPanel}>
                <div className="absolute top-4 bg-black/50 backdrop-blur px-3 py-1 rounded-full text-xs text-white border border-white/10 z-10 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                    Canvas
                </div>
                <InteractiveCanvas />
            </div>

            {/* Right Panel: Inspector */}
            <div className={styles.rightPanel}>
                <Inspector />
            </div>

            {/* Bottom Panel: Timeline */}
            <div className={styles.bottomPanel}>
                <Timeline />
            </div>
        </div>
    );
}
