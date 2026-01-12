import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { VisualObject, Animation } from '../../types/timeline';

interface Props {
    object: VisualObject;
}

export const AnimatedVisualObject: React.FC<Props> = ({ object }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Default static transform
    let opacity = object.opacity;
    let translateX = 0;
    let translateY = 0;
    let scale = 1;
    let rotate = object.rotation;

    // --- Enter Animation ---
    if (object.enterAnimation && object.enterAnimation.type !== 'none') {
        const { type, duration, delay = 0 } = object.enterAnimation;
        // Calculate progress based on startFrame of the object
        // The object is rendered inside a Sequence, so 'frame' is relative to the Sequence start.
        // But we want it relative to the 'start of appearance', which is 0 in the Sequence context.

        const enterProgress = spring({
            frame: frame - delay,
            fps,
            config: {
                damping: 200, // No bounce by default for interpolate, unless 'elastic' used manually
            },
            durationInFrames: duration,
        });

        // Basic Interpolations
        if (type === 'fade') {
            opacity *= interpolate(enterProgress, [0, 1], [0, 1]);
        }
        else if (type === 'scale') {
            scale *= interpolate(enterProgress, [0, 1], [0, 1]);
        }
        else if (type === 'slide') {
            // Default slide from bottom
            translateY += interpolate(enterProgress, [0, 1], [100, 0]);
        }
        else if (type === 'bounce') {
            const bounceProgress = spring({
                frame: frame - delay,
                fps,
                config: { damping: 12 }, // Bouncy
            });
            scale *= interpolate(bounceProgress, [0, 1], [0, 1]);
        }
    }

    // --- Loop Animation (e.g. Pulse) ---
    if (object.loopAnimation && object.loopAnimation.type === 'pulse') {
        // Continuous sine wave
        const pulse = Math.sin(frame / 10) * 0.05; // +/- 5% scale
        scale = scale * (1 + pulse);
    }

    // --- Exit Animation ---
    if (object.exitAnimation && object.exitAnimation.type !== 'none') {
        const { type, duration } = object.exitAnimation;
        // Exit starts at: totalDuration - exitDuration
        const exitStartFrame = object.durationFrames - duration;

        // Only calculate if we are in the exit window
        if (frame > exitStartFrame) {
            const exitProgress = interpolate(
                frame,
                [exitStartFrame, object.durationFrames],
                [0, 1],
                { extrapolateRight: 'clamp' }
            );

            if (type === 'fade') {
                opacity *= (1 - exitProgress);
            }
            else if (type === 'scale') {
                scale *= (1 - exitProgress);
            }
        }
    }


    const style: React.CSSProperties = {
        position: 'absolute',
        left: `${object.x}%`,
        top: `${object.y}%`,
        width: `${object.width}%`,
        height: `${object.height}%`,
        objectFit: 'contain',
        transform: `translate(${translateX}px, ${translateY}px) rotate(${rotate}deg) scale(${scale})`,
        opacity: opacity,
    };

    return <img src={object.file} style={style} />;
};
