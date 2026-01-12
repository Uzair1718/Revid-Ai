import React from 'react';
import { create } from 'zustand';
import { TimelineJSON, Word, AudioSegment, VisualObject } from '../types/timeline';
import { v4 as uuidv4 } from 'uuid';
import { syncScriptToTimeline } from '../utils/scriptSync';

interface Store {
    timeline: TimelineJSON;
    setTimeline: (timeline: TimelineJSON) => void;
    setDuration: (duration: number) => void;

    // Selection State
    activeSceneId: string | null;
    setActiveScene: (sceneId: string | null) => void;
    updateScene: (sceneId: string, newScene: Partial<TimelineJSON['scenes'][0]>) => void;
    updateSceneTiming: (sceneId: string, start: number, end: number) => void;

    updateWord: (wordId: string, newWord: Partial<Word>) => void;
    setScriptText: (text: string) => void;

    // Playback state
    currentTime: number; // in frames
    setCurrentTime: (time: number) => void;
    isPlaying: boolean;
    setIsPlaying: (isPlaying: boolean) => void;
    // UI state
    isGenerating: boolean;
    setIsGenerating: (isGenerating: boolean) => void;

    // UI Panels
    activeSidebarTab: 'layers' | 'text' | 'media' | 'audio' | 'settings' | 'agent' | 'export' | 'shapes' | 'emojis' | 'subtitles' | 'effects';
    setActiveSidebarTab: (tab: 'layers' | 'text' | 'media' | 'audio' | 'settings' | 'agent' | 'export' | 'shapes' | 'emojis' | 'subtitles' | 'effects') => void;

    activeVisualObjectId: string | null;
    setActiveVisualObject: (id: string | null) => void;
    playerRef: React.RefObject<any> | null;
    setPlayerRef: (ref: React.RefObject<any>) => void;

    updateTypewriter: (settings: Partial<TimelineJSON['typewriter']>) => void;
    setDimensions: (width: number, height: number) => void;
    addAudioTrack: (audio: AudioSegment) => void;
    updateAudioTrack: (id: string, updates: Partial<AudioSegment>) => void;
    removeAudioTrack: (id: string) => void;

    // Visual Objects
    addVisualObject: (object: VisualObject) => void;
    updateVisualObject: (id: string, updates: Partial<VisualObject>) => void;
    removeVisualObject: (id: string) => void;

    // Keyframes
    addKeyframe: (objectId: string, property: string, frame: number, value: number) => void;
    removeKeyframe: (objectId: string, property: string, frame: number) => void;

    updateGlobalEffect: (type: string, updates: Partial<any>) => void;
}

const initialTimeline: TimelineJSON = {
    fps: 30,
    width: 1920,
    height: 1080,
    durationFrames: 300,
    scenes: [
        {
            id: "scene1",
            start: 0,
            end: 300,
            background: "color",
            backgroundImage: "",
            camera: "static",
            style: "typewriter"
        }
    ],
    words: [
        { id: uuidv4(), text: "Welcome", startFrame: 0, endFrame: 30, speaker: "host", emotion: "neutral", importance: 0.8 },
        { id: uuidv4(), text: "to", startFrame: 30, endFrame: 45, speaker: "host", emotion: "neutral", importance: 0.5 },
        { id: uuidv4(), text: "REVID", startFrame: 45, endFrame: 90, speaker: "host", emotion: "excited", importance: 1.0 },
        { id: uuidv4(), text: "AI", startFrame: 90, endFrame: 120, speaker: "host", emotion: "excited", importance: 1.0 },
    ],
    audioTracks: [],
    visualObjects: [],
    globalEffects: [
        { id: 'grain', type: 'grain', intensity: 0.0, enabled: false },
        { id: 'vignette', type: 'vignette', intensity: 0.0, enabled: false },
        { id: 'chromatic', type: 'chromatic-aberration', intensity: 0.0, enabled: false }
    ],
    typewriter: {
        enabled: true,
        cursor: "block",
        speed: 1.0,
        style: "cinematic"
    }
};

export const useStore = create<Store>((set) => ({
    timeline: initialTimeline,
    activeSceneId: "scene1",
    currentTime: 0,
    isPlaying: false,
    isGenerating: false,
    activeSidebarTab: 'text',
    setActiveSidebarTab: (tab) => set({ activeSidebarTab: tab }),

    activeVisualObjectId: null,
    setActiveVisualObject: (id) => set({ activeVisualObjectId: id, activeSceneId: id ? null : undefined }),

    playerRef: null,
    setPlayerRef: (ref) => set({ playerRef: ref }),

    setTimeline: (timeline) => set({ timeline }),
    setDuration: (duration) => set((state) => ({ timeline: { ...state.timeline, durationFrames: duration } })),
    setDimensions: (width, height) => set((state) => ({ timeline: { ...state.timeline, width, height } })),

    setActiveScene: (id) => set({ activeSceneId: id, activeVisualObjectId: null }),
    setCurrentTime: (time) => set({ currentTime: time }),
    setIsPlaying: (playing) => set({ isPlaying: playing }),
    setIsGenerating: (generating) => set({ isGenerating: generating }),

    updateScene: (sceneId, newScene) => set((state) => ({
        timeline: {
            ...state.timeline,
            scenes: state.timeline.scenes.map(s => s.id === sceneId ? { ...s, ...newScene } : s)
        }
    })),

    updateSceneTiming: (sceneId, start, end) => set((state) => ({
        timeline: {
            ...state.timeline,
            scenes: state.timeline.scenes.map(s => s.id === sceneId ? { ...s, start, end } : s)
        }
    })),

    updateWord: (wordId, newWord) => set((state) => ({
        timeline: {
            ...state.timeline,
            words: state.timeline.words.map(w => w.id === wordId ? { ...w, ...newWord } : w)
        }
    })),

    setScriptText: (text) => set((state) => ({
        timeline: syncScriptToTimeline(state.timeline, text)
    })),

    updateTypewriter: (settings) => set((state) => ({
        timeline: {
            ...state.timeline,
            typewriter: { ...state.timeline.typewriter, ...settings }
        }
    })),

    addAudioTrack: (audio) => set((state) => ({
        timeline: {
            ...state.timeline,
            audioTracks: [...state.timeline.audioTracks, { ...audio, id: uuidv4() }]
        }
    })),

    updateAudioTrack: (id: string, updates: Partial<AudioSegment>) => set((state) => ({
        timeline: {
            ...state.timeline,
            audioTracks: state.timeline.audioTracks.map(a => a.id === id ? { ...a, ...updates } : a)
        }
    })),

    removeAudioTrack: (id: string) => set((state) => ({
        timeline: {
            ...state.timeline,
            audioTracks: state.timeline.audioTracks.filter(a => a.id !== id)
        }
    })),

    addVisualObject: (object) => set((state) => ({
        timeline: {
            ...state.timeline,
            visualObjects: [...(state.timeline.visualObjects || []), { ...object, id: uuidv4() }]
        }
    })),

    updateVisualObject: (id, updates) => set((state) => ({
        timeline: {
            ...state.timeline,
            visualObjects: (state.timeline.visualObjects || []).map(o => o.id === id ? { ...o, ...updates } : o)
        }
    })),

    removeVisualObject: (id) => set((state) => ({
        timeline: {
            ...state.timeline,
            visualObjects: (state.timeline.visualObjects || []).filter(o => o.id !== id)
        }
    })),

    addKeyframe: (objectId: string, property: string, frame: number, value: number) => set((state) => {
        const objects = [...(state.timeline.visualObjects || [])];
        const index = objects.findIndex(o => o.id === objectId);
        if (index === -1) return state;

        const obj = { ...objects[index] };
        obj.keyframes = { ...(obj.keyframes || {}) };

        const currentFrames = obj.keyframes[property] ? [...obj.keyframes[property]] : [];

        // Remove existing keyframe at same frame if exists
        const existingIndex = currentFrames.findIndex(k => k.frame === frame);
        if (existingIndex !== -1) {
            currentFrames[existingIndex] = { frame, value, easing: 'linear' };
        } else {
            currentFrames.push({ frame, value, easing: 'linear' });
        }

        // Sort by frame
        currentFrames.sort((a, b) => a.frame - b.frame);

        obj.keyframes[property] = currentFrames;
        objects[index] = obj;

        return {
            timeline: {
                ...state.timeline,
                visualObjects: objects
            }
        };
    }),

    removeKeyframe: (objectId: string, property: string, frame: number) => set((state) => {
        const objects = [...(state.timeline.visualObjects || [])];
        const index = objects.findIndex(o => o.id === objectId);
        if (index === -1) return state;

        const obj = { ...objects[index] };
        if (!obj.keyframes || !obj.keyframes[property]) return state;

        obj.keyframes = { ...obj.keyframes };
        obj.keyframes[property] = obj.keyframes[property].filter(k => k.frame !== frame);

        objects[index] = obj;

        return {
            timeline: {
                ...state.timeline,
                visualObjects: objects
            }
        };
    }),

    updateGlobalEffect: (type: string, updates: Partial<any>) => set((state) => ({
        timeline: {
            ...state.timeline,
            globalEffects: state.timeline.globalEffects.map(effect =>
                effect.type === type ? { ...effect, ...updates } : effect
            )
        }
    })),

}));
