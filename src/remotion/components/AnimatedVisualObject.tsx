import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { VisualObject, Animation } from '../../types/timeline';

interface Props {
    object: VisualObject;
}

export const AnimatedVisualObject: React.FC<Props> = ({ object }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Base Transform Values
    let calculatedOpacity = object.opacity ?? 1;
    let calculatedX = object.x ?? 50;
    let calculatedY = object.y ?? 50;
    let calculatedScale = 1;
    let calculatedRotate = object.rotation ?? 0;

    // --- KEYFRAME INTERPOLATION ---
    // If keyframes exist, they OVERRIDE the base value for that property
    if (object.keyframes) {
        if (object.keyframes.x?.length) {
            calculatedX = interpolate(
                frame,
                object.keyframes.x.map(k => k.frame),
                object.keyframes.x.map(k => k.value),
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );
        }
        if (object.keyframes.y?.length) {
            calculatedY = interpolate(
                frame,
                object.keyframes.y.map(k => k.frame),
                object.keyframes.y.map(k => k.value),
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );
        }
        if (object.keyframes.opacity?.length) {
            calculatedOpacity = interpolate(
                frame,
                object.keyframes.opacity.map(k => k.frame),
                object.keyframes.opacity.map(k => k.value),
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );
        }
        if (object.keyframes.rotation?.length) {
            calculatedRotate = interpolate(
                frame,
                object.keyframes.rotation.map(k => k.frame),
                object.keyframes.rotation.map(k => k.value),
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );
        }
        if (object.keyframes.scale?.length) {
            calculatedScale = interpolate(
                frame,
                object.keyframes.scale.map(k => k.frame),
                object.keyframes.scale.map(k => k.value),
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );
        }
    }

    // --- PRESET MODIFIERS (Enter/Exit/Loop) ---
    // Offsets are applied ON TOP of the keyframed/base values
    let offsetX = 0;
    let offsetY = 0;
    let scaleMultiplier = 1;
    let opacityMultiplier = 1;

    // Enter Animation
    if (object.enterAnimation && object.enterAnimation.type !== 'none') {
        const { type, duration, delay = 0 } = object.enterAnimation;
        const enterProgress = spring({
            frame: frame - delay,
            fps,
            config: { damping: 200 },
            durationInFrames: duration,
        });

        if (type === 'fade') opacityMultiplier *= interpolate(enterProgress, [0, 1], [0, 1]);
        else if (type === 'scale') scaleMultiplier *= interpolate(enterProgress, [0, 1], [0, 1]);
        else if (type === 'slide') offsetY += interpolate(enterProgress, [0, 1], [100, 0]);
        else if (type === 'bounce') {
            const bounce = spring({ frame: frame - delay, fps, config: { damping: 12 } });
            scaleMultiplier *= interpolate(bounce, [0, 1], [0, 1]);
        }
    }

    // Exit Animation
    if (object.exitAnimation && object.exitAnimation.type !== 'none') {
        const { type, duration } = object.exitAnimation;
        const exitStartFrame = object.durationFrames - duration;
        if (frame > exitStartFrame) {
            const exitProgress = interpolate(frame, [exitStartFrame, object.durationFrames], [0, 1], { extrapolateRight: 'clamp' });
            if (type === 'fade') opacityMultiplier *= (1 - exitProgress);
            else if (type === 'scale') scaleMultiplier *= (1 - exitProgress);
        }
    }

    // Loop Animation
    if (object.loopAnimation?.type === 'pulse') {
        scaleMultiplier *= (1 + Math.sin(frame / 10) * 0.05);
    } else if (object.loopAnimation?.type === 'shake') {
        offsetX += Math.sin(frame / 2) * 5;
    }

    // Final Composition
    const style: React.CSSProperties = {
        position: 'absolute',
        left: `${calculatedX}%`,
        top: `${calculatedY}%`,
        width: `${object.width}%`,
        height: `${object.height}%`,
        transform: `translate(${offsetX}px, ${offsetY}px) rotate(${calculatedRotate}deg) scale(${calculatedScale * scaleMultiplier})`,
        opacity: calculatedOpacity * opacityMultiplier,
    };

    // --- RENDER TEXT ---
    if (object.type === 'text' && object.text) {
        const textStyle: React.CSSProperties = {
            ...style,
            display: 'flex',
            justifyContent: object.textAlign === 'center' ? 'center' : object.textAlign === 'right' ? 'flex-end' : 'flex-start',
            alignItems: 'center',
            fontFamily: object.fontFamily || 'Inter',
            fontWeight: object.fontWeight || 700,
            fontSize: `${object.fontSize || 40}px`,
            color: object.color || '#ffffff',
            letterSpacing: `${object.letterSpacing || 0}px`,
            lineHeight: object.lineHeight || 1.2,
            whiteSpace: 'pre-wrap',
            textShadow: object.textShadow ? `${object.textShadow.x}px ${object.textShadow.y}px ${object.textShadow.blur}px ${object.textShadow.color}` : 'none',
        };

        // Typewriter Effect (Per character)
        if (object.enterAnimation?.type === 'typewriter') {
            const chars = object.text.split('');
            const speed = 2; // frames per char
            const currentVisbleCount = Math.floor((frame - (object.enterAnimation.delay || 0)) / speed);

            return (
                <div style={textStyle}>
                    {chars.map((char, i) => (
                        <span key={i} style={{ opacity: i <= currentVisbleCount ? 1 : 0 }}>{char}</span>
                    ))}
                </div>
            );
        }

        return <div style={textStyle}>{object.text}</div>;
    }

    // --- RENDER IMAGE/SHAPE ---
    return <img src={object.file} style={{ ...style, objectFit: 'contain' }} />;
};
