export type SceneStyle = 'talking-head' | 'typewriter' | 'cinematic';
export type CameraMovement = 'static' | 'pan' | 'zoom';
export type BackgroundType = 'video' | 'image' | 'color';

export interface Scene {
    id: string;
    start: number; // Frame number
    end: number;   // Frame number
    background: BackgroundType;
    backgroundImage?: string; // REVID Compliance: was backgroundMediaUrl
    camera: CameraMovement;
    style: SceneStyle;
    textAnimation?: 'fade' | 'slide' | 'scale' | 'none';
    textColor?: string;
    fontSize?: number; // percentage or pixels, defaults to base
    properties?: Record<string, any>; // For extra metadata
}

export interface Word {
    id: string;
    text: string;
    startFrame: number;
    endFrame: number;
    speaker: string;
    emotion: 'neutral' | 'happy' | 'sad' | 'excited' | 'tense';
    importance: number; // 0.0 to 1.0
}

export interface AudioSegment {
    id: string;
    type: 'original' | 'aiVoice' | 'music';
    file: string;
    startFrame: number;
    volume?: number; // 0 to 1
    durationFrames?: number; // Total duration of the clip
    trimStart?: number; // Frame to start playing from in the source file
    fadeInFrames?: number;
    fadeOutFrames?: number;
}

export interface VisualObject {
    id: string;
    type: 'shape' | 'emoji' | 'image';
    file: string; // path to svg/png
    x: number; // percentage 0-100
    y: number; // percentage 0-100
    width: number; // percentage
    height: number; // percentage
    rotation: number; // degrees
    opacity: number; // 0-1
    startFrame: number;
    durationFrames: number;
}

export interface TypewriterSettings {
    enabled: boolean;
    cursor: 'block' | 'line' | 'underscore';
    speed: number;
    sound?: string;
    style: 'cinematic' | 'terminal' | 'clean';
}

export interface TimelineJSON {
    fps: number;
    width: number;
    height: number;
    durationFrames: number;
    scenes: Scene[];
    words: Word[];
    audioTracks: AudioSegment[]; // REVID Compliance: was audio
    visualObjects: VisualObject[]; // Legacy integration
    typewriter: TypewriterSettings;
}
