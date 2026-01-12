"use client";
import React, { useRef, useState, useEffect } from 'react';
import { Player } from '@remotion/player';
import { useStore } from '../../store/useStore';
import { MainVideo } from '../../remotion/MainVideo';
import { Move, CornerDownRight } from 'lucide-react';

export default function InteractiveCanvas() {
    const { timeline, activeVisualObjectId, updateVisualObject, setActiveVisualObject } = useStore();
    const activeObject = timeline.visualObjects?.find(o => o.id === activeVisualObjectId);
    const containerRef = useRef<HTMLDivElement>(null);
    const [containerRect, setContainerRect] = useState<DOMRect | null>(null);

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
            {activeObject && (
                <div
                    style={{
                        position: 'absolute',
                        left: videoRect.left + (activeObject.x / 100) * videoRect.width,
                        top: videoRect.top + (activeObject.y / 100) * videoRect.height,
                        width: (activeObject.width / 100) * videoRect.width,
                        height: (activeObject.height / 100) * videoRect.height,
                        transform: `translate(0, 0) rotate(${activeObject.rotation}deg)`, // Translation handled by left/top
                        // We use a transparent border to catch events but not obscure
                        border: '2px solid var(--accent-primary)',
                        pointerEvents: 'auto',
                        boxShadow: '0 0 10px rgba(0, 240, 255, 0.4)'
                    }}
                    onMouseDown={handleDragStart}
                    className="group"
                >
                    {/* Drag Handle (Center) */}
                    <div className="absolute inset-0 cursor-move opacity-0 hover:opacity-100 flex items-center justify-center">
                        <Move size={16} className="text-white drop-shadow-md" />
                    </div>

                    {/* Resize Handle (Bottom Right) */}
                    <div
                        className="absolute -bottom-2 -right-2 w-4 h-4 bg-white border border-blue-500 rounded-full cursor-se-resize flex items-center justify-center hover:scale-125 transition-transform"
                        onMouseDown={(e) => handleResizeStart(e, 'br')}
                    >
                    </div>
                </div>
            )}

        </div>
    );
}
