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

export type AnimationType = 'none' | 'fade' | 'slide' | 'scale' | 'rotate' | 'bounce' | 'shake' | 'pulse';
export type EasingType = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'elastic';

export interface Animation {
    type: AnimationType;
    duration: number; // in frames used for the transition
    delay: number; // in frames
    easing: EasingType;
    direction?: 'in' | 'out'; // For entering or exiting
    params?: Record<string, any>; // generic params like { x: 100 } for slide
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
    // New Animation Fields
    enterAnimation?: Animation;
    exitAnimation?: Animation;
    loopAnimation?: Animation;
}

export type EffectType = 'grain' | 'vignette' | 'chromatic-aberration' | 'blur';

export interface Effect {
    id: string;
    type: EffectType;
    intensity: number; // 0 to 1
    enabled: boolean;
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
    globalEffects: Effect[]; // New Master Effects Layer
}
