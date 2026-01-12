import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Audio, Sequence } from 'remotion';
import { TimelineJSON } from '../types/timeline';

export const MainVideo: React.FC<{ timeline: TimelineJSON }> = ({ timeline }) => {
    const frame = useCurrentFrame();
    const { fps, width, height } = useVideoConfig();

    // Find current scene
    const currentScene = timeline.scenes.find(s => frame >= s.start && frame < s.end);

    // Fallback if no scene defined for this frame
    if (!currentScene) return <AbsoluteFill style={{ backgroundColor: 'black' }} />;

    // Text Logic
    // If Typewriter: We act on the whole scene text, not just the current word.
    // If Cinematic: We act on current word with pop/scale effects.

    let contentToRender = null;

    // Text Animation Logic
    const wordProgress = (frame - (currentScene.style === 'typewriter' ? currentScene.start : 0)) / 10; // Approx logic

    // Apply animation style
    const getTextStyle = (wordStart: number) => {
        const localProgress = Math.min(1, Math.max(0, (frame - wordStart) / 10)); // 10 frame fade in

        let transform = `scale(${1})`;
        let opacity = 1;

        if (currentScene.textAnimation === 'fade') {
            opacity = localProgress;
        } else if (currentScene.textAnimation === 'slide') {
            transform = `translateY(${interpolate(localProgress, [0, 1], [20, 0])}px)`;
            opacity = localProgress;
        } else if (currentScene.textAnimation === 'scale') {
            transform = `scale(${interpolate(localProgress, [0, 1], [0.5, 1], { extrapolateRight: "clamp" })})`;
            opacity = localProgress;
        }

        return { transform, opacity };
    };

    if (currentScene.style === 'typewriter') {
        // Collect all words in this scene
        const sceneWords = timeline.words.filter(w => w.startFrame >= currentScene.start && w.endFrame <= currentScene.end);

        // Construct the full string
        const fullText = sceneWords.map(w => w.text).join(" ");

        // Calculate progress in the scene
        const sceneDuration = currentScene.end - currentScene.start;
        const sceneProgress = Math.max(0, frame - currentScene.start) / sceneDuration;

        // Speed logic: 
        // speed=1.0 -> Finish at 80% (0.8)
        // speed=2.0 -> Finish at 40% (0.4)
        // speed=0.5 -> Finish at 100% (would be 1.6, but clamped to 1.0)
        const completionPoint = Math.min(1.0, 0.8 / (timeline.typewriter.speed || 1));

        // Characters to show
        const charCount = Math.floor(interpolate(sceneProgress, [0, completionPoint], [0, fullText.length], { extrapolateRight: "clamp" }));
        const visibleText = fullText.substring(0, charCount);

        contentToRender = (
            <div style={{
                color: currentScene.textColor || '#0f0', // Modified color
                fontSize: (currentScene.fontSize || 60) * 0.6, // Adjusted scale for typewriter
                fontFamily: 'monospace',
                fontWeight: 600,
                textAlign: 'left',
                maxWidth: '80%',
                lineHeight: 1.5,
                textShadow: `0 0 10px ${currentScene.textColor || '#0f0'}`
            }}>
                {'> '}
                {visibleText}
                <span className="animate-pulse">_</span>
            </div>
        );
    } else {
        // Cinematic / Talking Head: Word by Word
        const currentWord = timeline.words.find(w => frame >= w.startFrame && frame < w.endFrame);
        if (currentWord) {
            const animStyle = getTextStyle(currentWord.startFrame);
            contentToRender = (
                <div style={{
                    color: currentScene.textColor || 'white', // Modified color
                    fontSize: currentScene.fontSize || 100, // Modified size
                    fontFamily: 'var(--font-inter)',
                    fontWeight: currentWord.importance > 0.8 ? 800 : 400,
                    letterSpacing: '-3px',
                    textAlign: 'center',
                    textShadow: '0 10px 30px rgba(0,0,0,0.5)',
                    transform: `${animStyle.transform} scale(${currentWord.importance > 0.8 ? 1.1 : 1})`,
                    opacity: animStyle.opacity,
                    transition: 'transform 0.1s',
                }}>
                    {currentWord.text}
                </div>
            );
        }
    }

    // Camera Logic
    const progress = (frame - currentScene.start) / (currentScene.end - currentScene.start);
    const zoomScale = currentScene.camera === 'zoom' ? interpolate(progress, [0, 1], [1, 1.2]) : 1;
    const panX = currentScene.camera === 'pan' ? interpolate(progress, [0, 1], [0, 100]) : 0;

    return (
        <AbsoluteFill style={{
            backgroundColor: currentScene.style === 'typewriter' ? '#111' : '#000',
            fontFamily: 'var(--font-inter)',
            overflow: 'hidden'
        }}>

            {/* Camera Container */}
            <AbsoluteFill style={{
                transform: `scale(${zoomScale}) translateX(${panX}px)`,
                transformOrigin: 'center center'
            }}>

                {/* Background Layer */}

                {/* Image Background */}
                {currentScene.background === 'image' && currentScene.backgroundImage && (
                    <div style={{
                        position: 'absolute', inset: 0,
                        backgroundImage: `url(${currentScene.backgroundImage})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        zIndex: -1
                    }} />
                )}

                {currentScene.style === 'cinematic' && (
                    <div style={{
                        position: 'absolute', inset: 0,
                        background: 'radial-gradient(circle at center, rgba(26,29,53,0.8) 0%, #000 90%)',
                        zIndex: 0
                    }} />
                )}

                {currentScene.style === 'typewriter' && !currentScene.backgroundImage && (
                    <div style={{
                        position: 'absolute', inset: 0,
                        background: '#0d0d0d',
                        zIndex: -1
                    }} />
                )}

                {/* Optional dark overlay for legibility if background image exists in typewriter */}
                {currentScene.style === 'typewriter' && currentScene.backgroundImage && (
                    <div style={{
                        position: 'absolute', inset: 0,
                        background: 'rgba(13, 13, 13, 0.85)', // High opacity to keep terminal vibe but show hint of BG
                        zIndex: 0
                    }} />
                )}

                {/* Foreground Text Layer */}
                <div style={{
                    width: '100%', height: '100%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 10
                }}>
                    {contentToRender}
                </div>

            </AbsoluteFill>

            {/* Audio Layers */}
            {timeline.audioTracks.map((audio, i) => (
                <Sequence
                    key={audio.id || i}
                    from={audio.startFrame}
                    durationInFrames={audio.durationFrames || 300}
                >
                    <Audio
                        src={audio.file}
                        startFrom={audio.trimStart || 0}
                        endAt={(audio.trimStart || 0) + (audio.durationFrames || 300)}
                        volume={(f) => {
                            const relFrame = f;
                            const duration = audio.durationFrames || 300;
                            let vol = audio.volume !== undefined ? audio.volume : 0.8;
                            if (audio.fadeInFrames && relFrame < audio.fadeInFrames) {
                                vol *= (relFrame / audio.fadeInFrames);
                            }
                            if (audio.fadeOutFrames && relFrame > (duration - audio.fadeOutFrames)) {
                                const remaining = duration - relFrame;
                                vol *= Math.max(0, remaining / audio.fadeOutFrames);
                            }
                            return vol;
                        }}
                    />
                </Sequence>
            ))}

            {/* Visual Objects Layer (Shapes, Emojis) */}
            {timeline.visualObjects && timeline.visualObjects.map((obj) => (
                <Sequence
                    key={obj.id}
                    from={obj.startFrame}
                    durationInFrames={obj.durationFrames}
                >
                    <div style={{
                        position: 'absolute',
                        left: `${obj.x}%`,
                        top: `${obj.y}%`,
                        width: `${obj.width}%`,
                        height: `${obj.height}%`,
                        transform: `rotate(${obj.rotation}deg)`,
                        opacity: obj.opacity,
                        zIndex: 20 // Above text
                    }}>
                        <img
                            src={obj.file}
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                            alt="visual asset"
                        />
                    </div>
                </Sequence>
            ))}

        </AbsoluteFill >
    );
};
