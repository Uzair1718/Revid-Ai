import React from 'react';
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from 'remotion';
import { Effect } from '../../types/timeline';

export const EffectsLayer: React.FC<{ effects: Effect[] }> = ({ effects }) => {
    const frame = useCurrentFrame();
    const { width, height } = useVideoConfig();

    return (
        <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 1000 }}>
            {effects.map(effect => {
                if (!effect.enabled) return null;

                if (effect.type === 'vignette') {
                    return (
                        <AbsoluteFill
                            key={effect.id}
                            style={{
                                background: `radial-gradient(circle, transparent ${100 - (effect.intensity * 100)}%, black 150%)`, // Simple vignette
                                opacity: 0.8
                            }}
                        />
                    );
                }

                if (effect.type === 'grain') {
                    // Create dynamic noise using SVG noise filter
                    // We toggle between two noise positions to emulate movement without heavy calculation
                    const noiseOffset = frame % 2 === 0 ? 0 : 100;
                    return (
                        <div key={effect.id} style={{ position: 'absolute', inset: 0, opacity: effect.intensity * 0.15, mixBlendMode: 'normal', pointerEvents: 'none' }}>
                            <svg width='100%' height='100%'>
                                <filter id='noiseFilter'>
                                    <feTurbulence
                                        type='fractalNoise'
                                        baseFrequency='0.8'
                                        numOctaves='3'
                                        stitchTiles='stitch'
                                        seed={frame} /* Animate seed for moving grain */
                                    />
                                    <feColorMatrix type="saturate" values="0" />
                                </filter>
                                <rect width='100%' height='100%' filter='url(#noiseFilter)' />
                            </svg>
                        </div>
                    );
                }

                if (effect.type === 'chromatic-aberration') {
                    // CA is tricky in pure CSS/SVG without duplicating content. 
                    // A simple visual hack is to overlay a "ghost" of colors or use mix-blend-mode with a slightly offset gradient?
                    // For true CA we need to duplicate the underlying video which is expensive in Remotion/React.
                    // Instead, let's do a "RGB Split" simulation using a text/glitch overlay or just a color tint for now.
                    // OR: We apply a subtle screen-space distortion using filters if supported.

                    // For simpler implementation now: Just a subtle color fringe overlay (not true CA but adds "vibe")
                    const offset = effect.intensity * 10;
                    return (
                        <div key={effect.id} style={{
                            position: 'absolute',
                            inset: 0,
                            boxShadow: `inset ${offset}px 0 0 rgba(255,0,0,0.1), inset -${offset}px 0 0 rgba(0,0,255,0.1)`,
                            mixBlendMode: 'screen',
                            pointerEvents: 'none'
                        }} />
                    );
                }

                return null;
            })}
        </AbsoluteFill>
    );
};
