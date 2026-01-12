"use client";
import React, { useState } from 'react';
import { Download, Check, AlertCircle, Loader } from 'lucide-react';
import { useStore } from '../store/useStore';
import { CanvasRecorder } from '../lib/recorder';

export default function ExportPanel() {
    const { timeline, playerRef } = useStore();
    const [isRendering, setIsRendering] = useState(false);
    const [progress, setProgress] = useState(0);
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
    const [items, setItems] = useState<{ id: string, label: string, status: 'pending' | 'processing' | 'done', type: 'mp4' | 'srt' | 'json' | 'audio' }[]>([
        { id: 'mp4', label: 'Screen Record (WebM)', status: 'pending', type: 'mp4' },
        { id: 'json', label: 'Timeline Data (.json)', status: 'pending', type: 'json' }
    ]);

    const handleExport = async () => {
        if (!playerRef?.current) {
            alert("Player not ready. Please try again.");
            return;
        }

        const recorder = new CanvasRecorder();

        try {
            alert("Please select the current tab ('This Tab') and share audio when prompted.");
            await recorder.startScreenCapture();

            setIsRendering(true);
            setDownloadUrl(null);
            setProgress(0);

            // Start Playback
            playerRef.current.seekTo(0);
            playerRef.current.play();

            const durationMs = (timeline.durationFrames / timeline.fps) * 1000;
            const startTime = Date.now();

            const interval = setInterval(() => {
                const elapsed = Date.now() - startTime;
                const p = Math.min(99, (elapsed / durationMs) * 100);
                setProgress(p);

                if (elapsed >= durationMs) {
                    clearInterval(interval);
                    finishRecording();
                }
            }, 100);

            const finishRecording = async () => {
                playerRef.current.pause();
                const blob = await recorder.stop();
                const url = window.URL.createObjectURL(blob);
                setDownloadUrl(url);
                setIsRendering(false);
                setProgress(100);
            };

        } catch (e: any) {
            console.error(e);
            setIsRendering(false);
        }
    };

    return (
        <div className="flex flex-col h-full">
            <div className="panel-header flex items-center gap-2">
                <Download size={14} className="text-blue-400" />
                <span>Export Project</span>
            </div>

            <div className="p-4 flex-1 overflow-y-auto">
                <div className="mb-6">
                    <h3 className="text-[10px] uppercase font-bold text-gray-500 mb-3 tracking-wider">Output Settings</h3>
                    <div className="space-y-3 text-xs text-white">
                        <div className="flex justify-between items-center bg-[#1a1d35] p-2 rounded border border-[#222544]">
                            <span className="text-gray-400">Resolution</span>
                            <span className="font-bold">1080x1920 (9:16)</span>
                        </div>
                        <div className="flex justify-between items-center bg-[#1a1d35] p-2 rounded border border-[#222544]">
                            <span className="text-gray-400">Duration</span>
                            <span className="font-bold">{(timeline.durationFrames / 30).toFixed(1)}s</span>
                        </div>
                        <div className="flex justify-between items-center bg-[#1a1d35] p-2 rounded border border-[#222544]">
                            <span className="text-gray-400">Frame Rate</span>
                            <span className="font-bold">30 FPS</span>
                        </div>
                    </div>
                </div>

                <div className="mb-6">
                    <h3 className="text-[10px] uppercase font-bold text-gray-500 mb-3 tracking-wider">Artifacts</h3>
                    <div className="space-y-2">
                        {items.map(item => (
                            <div key={item.id} className="flex items-center gap-3 p-2 rounded hover:bg-[#1a1d35] transition-colors border border-transparent hover:border-[#222544] cursor-pointer">
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${true ? 'bg-blue-600 border-blue-500' : 'border-gray-600'
                                    }`}>
                                    <Check size={10} className="text-white" />
                                </div>
                                <span className="text-xs text-secondary-text flex-1">{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-auto">
                    {isRendering ? (
                        <div className="w-full bg-[#1a1d35] rounded-lg p-4 border border-[#222544] text-center">
                            <div className="flex justify-center mb-2">
                                <Loader size={20} className="text-blue-400 animate-spin" />
                            </div>
                            <h4 className="text-xs text-white font-bold mb-1">Rendering...</h4>
                            <p className="text-[10px] text-gray-500 mb-3">Please wait while we genearte your video.</p>

                            <div className="h-1 bg-[#070a1b] rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-blue-500 transition-all duration-300"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    ) : downloadUrl ? (
                        <div className="space-y-2">
                            <a
                                href={downloadUrl}
                                target="_blank"
                                className="block w-full bg-green-600 hover:bg-green-500 text-white p-3 rounded text-xs font-bold text-center transition-colors"
                            >
                                DOWNLOAD VIDEO
                            </a>
                            <button
                                onClick={() => setDownloadUrl(null)}
                                className="block w-full bg-[#1a1d35] hover:bg-[#222544] text-gray-400 p-2 rounded text-xs transition-colors"
                            >
                                Back
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={handleExport}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white p-3 rounded text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                        >
                            <Download size={14} />
                            EXPORT ALL
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
