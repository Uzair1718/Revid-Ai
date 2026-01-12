"use client";
import React, { useRef } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { useStore } from '../store/useStore';
import { MainVideo } from '../remotion/MainVideo';

export default function Preview() {
    const { timeline } = useStore();
    // No need to pass currentTime as prop, Player handles its own state, 
    // but in a real app we'd sync them. For now, we just pass the timeline data.

    return (
        <div className="w-full h-full bg-black flex items-center justify-center">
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
                    maxWidth: '100%',
                    maxHeight: '100%'
                }}
                controls
                clickToPlay
                acknowledgeRemotionLicense
            />
        </div>
    );
}
