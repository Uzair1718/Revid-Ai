import { Composition } from 'remotion';
import { MainVideo } from './MainVideo';
import { TimelineJSON } from '../types/timeline';

export const RemotionRoot: React.FC = () => {
    // Default/Initial props for the preview in Remotion Player or bare render
    const defaultTimeline: TimelineJSON = {
        fps: 30,
        width: 1080,
        height: 1920,
        durationFrames: 300,
        scenes: [],
        words: [],
        audioTracks: [],
        visualObjects: [],
        typewriter: {
            enabled: true,
            cursor: 'block',
            speed: 1,
            style: 'terminal'
        }
    };

    return (
        <Composition
            id="Main"
            component={MainVideo}
            durationInFrames={300}
            fps={30}
            width={1080}
            height={1920}
            defaultProps={{
                timeline: defaultTimeline
            }}
        />
    );
};
