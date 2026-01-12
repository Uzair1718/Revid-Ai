export class CanvasRecorder {
    private mediaRecorder: MediaRecorder | null = null;
    private chunks: Blob[] = [];

    // Removed canvas dependency as we will use Screen Capture
    constructor() { }

    async startScreenCapture(): Promise<void> {
        this.chunks = [];
        try {
            // Request Screen Share - User must select the specific Tab or Window
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: {
                    displaySurface: "browser", // Prefer tab
                    frameRate: 30
                },
                audio: true // Capture system audio
            });

            // Find valid mime type
            const types = [
                "video/webm;codecs=vp9",
                "video/webm;codecs=vp8",
                "video/webm"
            ];
            const mimeType = types.find(type => MediaRecorder.isTypeSupported(type)) || "video/webm";

            this.mediaRecorder = new MediaRecorder(stream, {
                mimeType,
                videoBitsPerSecond: 8000000
            });

            this.mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    this.chunks.push(e.data);
                }
            };

            // Should we stop automatically if user stops sharing?
            stream.getVideoTracks()[0].onended = () => {
                // Handle stop
            };

            this.mediaRecorder.start();

        } catch (e) {
            console.error("Screen Capture cancelled", e);
            throw e;
        }
    }

    stop(): Promise<Blob> {
        return new Promise((resolve) => {
            if (!this.mediaRecorder) return resolve(new Blob([]));

            this.mediaRecorder.onstop = () => {
                const blob = new Blob(this.chunks, { type: this.mediaRecorder?.mimeType });

                // Stop all tracks to clear "Sharing" indicator
                this.mediaRecorder?.stream.getTracks().forEach(track => track.stop());

                resolve(blob);
            };

            this.mediaRecorder.stop();
        });
    }
}
