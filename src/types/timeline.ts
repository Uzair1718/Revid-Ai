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

export type AnimationType = 'none' | 'fade' | 'slide' | 'scale' | 'rotate' | 'bounce' | 'shake' | 'pulse' | 'typewriter';
export type EasingType = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'elastic' | 'bounce';

export interface Keyframe {
    frame: number; // Relative to object start
    value: number;
    easing: EasingType;
}

export interface Animation {
    type: AnimationType; // PRESET type
    duration: number; // in frames
    delay?: number;
    easing?: EasingType;
}

export interface VisualObject {
    id: string;
    type: 'image' | 'video' | 'text' | 'shape' | 'emoji';
    file: string; // URL or content
    x: number; // %
    y: number; // %
    width: number; // %
    height: number; // %
    rotation: number; // degrees
    opacity: number; // 0-1

    // Timing
    startFrame: number;
    durationFrames: number;

    // Animations (Presets)
    enterAnimation?: Animation;
    exitAnimation?: Animation;
    loopAnimation?: Animation;

    // Keyframes (Pro)
    keyframes?: Record<string, Keyframe[]>; // e.g. { "x": [...], "opacity": [...] }

    // Text Properties (Only for type='text')
    text?: string;
    fontFamily?: string;
    fontWeight?: number;
    fontSize?: number; // relative scale
    letterSpacing?: number; // px
    lineHeight?: number; // relative
    color?: string;
    textAlign?: 'left' | 'center' | 'right';
    textOutline?: { width: number, color: string };
    textShadow?: { color: string, blur: number, x: number, y: number };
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
