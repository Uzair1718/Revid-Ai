"use client";
import React, { useRef, useState, useEffect } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { useStore } from '../../store/useStore';
import { MainVideo } from '../../remotion/MainVideo';
import { Move, CornerDownRight } from 'lucide-react';

export default function InteractiveCanvas() {
    const { timeline, activeVisualObjectId, updateVisualObject, setActiveVisualObject, setPlayerRef } = useStore();
    const activeObject = timeline.visualObjects?.find(o => o.id === activeVisualObjectId);
    const containerRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<PlayerRef>(null);
    const [containerRect, setContainerRect] = useState<DOMRect | null>(null);

    useEffect(() => {
        if (playerRef.current) {
            setPlayerRef(playerRef);
        }
    }, [setPlayerRef]);

    // Calculate the actual size of the video within the container (preserving aspect ratio)
    useEffect(() => {
        const updateRect = () => {
            if (containerRef.current) {
                const rect = containerRef.current.getBoundingClientRect();
                setContainerRect(rect);
            }
        };
        window.addEventListener('resize', updateRect);
        updateRect();
        return () => window.removeEventListener('resize', updateRect);
    }, []);

    // Helper to convert % to pixels based on the rendered video size
    // Note: The Player enables "contain" mode, so we need to calculate the actual video rect inside the container
    const getVideoRect = () => {
        if (!containerRect) return { left: 0, top: 0, width: 0, height: 0 };

        const containerAspect = containerRect.width / containerRect.height;
        const videoAspect = timeline.width / timeline.height;

        let width, height, left, top;

        if (containerAspect > videoAspect) {
            // Container is wider than video -> Video matches height
            height = containerRect.height;
            width = height * videoAspect;
            top = 0;
            left = (containerRect.width - width) / 2;
        } else {
            // Container is taller -> Video matches width
            width = containerRect.width;
            height = width / videoAspect;
            left = 0;
            top = (containerRect.height - height) / 2;
        }
        return { width, height, left, top };
    };

    const videoRect = getVideoRect();

    // Mouse Interaction Handlers
    const handleDragStart = (e: React.MouseEvent) => {
        if (!activeObject) return;

        const startX = e.clientX;
        const startY = e.clientY;
        const startObjX = activeObject.x;
        const startObjY = activeObject.y;

        const onMouseMove = (ev: MouseEvent) => {
            const deltaX = ev.clientX - startX;
            const deltaY = ev.clientY - startY;

            // Convert delta pixels to percentage
            const deltaXPercent = (deltaX / videoRect.width) * 100;
            const deltaYPercent = (deltaY / videoRect.height) * 100;

            updateVisualObject(activeObject.id, {
                x: startObjX + deltaXPercent,
                y: startObjY + deltaYPercent
            });
        };

        const onMouseUp = () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
    };

    // Resize Handler
    const handleResizeStart = (e: React.MouseEvent, corner: string) => {
        e.stopPropagation();
        if (!activeObject) return;

        const startX = e.clientX;
        const startObjWidth = activeObject.width;
        // Assume aspect ratio lock for now

        const onMouseMove = (ev: MouseEvent) => {
            const deltaX = ev.clientX - startX;
            const deltaWidthPercent = (deltaX / videoRect.width) * 100;

            // Simple updating for now
            updateVisualObject(activeObject.id, {
                width: Math.max(1, startObjWidth + deltaWidthPercent),
                height: Math.max(1, activeObject.height * ((startObjWidth + deltaWidthPercent) / startObjWidth))
            });
        };

        const onMouseUp = () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
    }

    return (
        <div ref={containerRef} className="relative w-full h-full flex items-center justify-center bg-black overflow-hidden select-none">
            {/* 1. Base Player */}
            <Player
                component={MainVideo}
                inputProps={{ timeline }}
                durationInFrames={timeline.durationFrames}
                compositionWidth={timeline.width}
                compositionHeight={timeline.height}
                fps={timeline.fps}
                style={{
                    width: '100%',
                    height: '100%',
                    // We rely on 'contain' behavior of the Player
                }}
                controls
                clickToPlay={false} // We handle clicks
            />

            {/* 2. Interactive Overlay */}
            {/* 2. Interactive Overlay (AE Style Gizmos) */}
            {activeObject && (
                <div
                    style={{
                        position: 'absolute',
                        left: videoRect.left + (activeObject.x / 100) * videoRect.width,
                        top: videoRect.top + (activeObject.y / 100) * videoRect.height,
                        width: (activeObject.width / 100) * videoRect.width,
                        height: (activeObject.height / 100) * videoRect.height,
                        transform: `translate(0, 0) rotate(${activeObject.rotation}deg)`,
                        border: '1px solid var(--accent-primary)',
                        pointerEvents: 'auto',
                        boxShadow: '0 0 0 1px rgba(59, 130, 246, 0.5)' // Double border effect
                    }}
                    onMouseDown={handleDragStart}
                    className="group"
                >
                    {/* Drag Surface */}
                    <div className="absolute inset-0 cursor-move" />

                    {/* Rotation Handle (Stick + Circle) */}
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex flex-col items-center">
                        <div className="w-2.5 h-2.5 bg-white border border-blue-600 rounded-full cursor-grab hover:bg-blue-100" />
                        <div className="w-px h-3.5 bg-blue-600" />
                    </div>

                    {/* Corner Handles (Squares) */}
                    {['tl', 'tr', 'bl', 'br'].map(corner => (
                        <div
                            key={corner}
                            className={`absolute w-2.5 h-2.5 bg-white border border-blue-600 z-50 hover:bg-blue-100 ${corner === 'tl' ? '-top-1.5 -left-1.5 cursor-nw-resize' :
                                corner === 'tr' ? '-top-1.5 -right-1.5 cursor-ne-resize' :
                                    corner === 'bl' ? '-bottom-1.5 -left-1.5 cursor-sw-resize' :
                                        '-bottom-1.5 -right-1.5 cursor-se-resize'
                                }`}
                            onMouseDown={(e) => handleResizeStart(e, corner)}
                        />
                    ))}

                    {/* Center Point */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 border border-blue-600 rounded-full opacity-50 flex items-center justify-center">
                        <div className="w-1 h-1 bg-blue-600 rounded-full" />
                    </div>
                </div>
            )}

        </div>
    );
}
