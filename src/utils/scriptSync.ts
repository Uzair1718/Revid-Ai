import { TimelineJSON, Word } from '../types/timeline';
import { v4 as uuidv4 } from 'uuid';

export const ESTIMATED_WORDS_PER_MINUTE = 150;
export const FRAMES_PER_WORD = 30 * (60 / ESTIMATED_WORDS_PER_MINUTE); // ~12 frames

export function syncScriptToTimeline(currentTimeline: TimelineJSON, newText: string): TimelineJSON {
    const newWordsRaw = newText.trim().split(/\s+/);
    const oldWords = currentTimeline.words;

    const reconciledWords: Word[] = [];
    let oldIndex = 0;

    // Simple reconciliation strategy:
    // Try to match words sequentially. If a mismatch occurs, insert new word.
    // This is a naive diff; for production, a Myers diff algorithm would be better.
    // But for "lovable" speed, effective approximation is key.

    let currentFrameTracker = 0;

    for (let i = 0; i < newWordsRaw.length; i++) {
        const text = newWordsRaw[i];

        // Try to find this word in the old list (lookahead window of 3 to handle small edits)
        let matchFound = false;
        for (let offset = 0; offset < 3; offset++) {
            if (oldIndex + offset < oldWords.length) {
                if (oldWords[oldIndex + offset].text === text) {
                    // Match found!
                    const matchedWord = oldWords[oldIndex + offset];
                    reconciledWords.push(matchedWord);

                    // Update tracker to end of this word
                    currentFrameTracker = matchedWord.endFrame;

                    // Advance oldIndex past this match
                    oldIndex += offset + 1;
                    matchFound = true;
                    break;
                }
            }
        }

        if (!matchFound) {
            // It's a new word (or changed word)
            // Insert it with estimated timing
            const duration = FRAMES_PER_WORD;
            // Start where the last word ended (or 0)
            const startFrame = reconciledWords.length > 0
                ? reconciledWords[reconciledWords.length - 1].endFrame
                : 0;

            const newWord: Word = {
                id: uuidv4(),
                text: text,
                startFrame: startFrame,
                endFrame: startFrame + duration,
                speaker: "host",
                emotion: "neutral",
                importance: 0.5
            };

            reconciledWords.push(newWord);
            currentFrameTracker += duration;
        }
    }

    // Recalculate duration
    const newDuration = Math.max(currentTimeline.durationFrames, currentFrameTracker + 30); // Buffer

    return {
        ...currentTimeline,
        words: reconciledWords,
        durationFrames: newDuration
    };
}
