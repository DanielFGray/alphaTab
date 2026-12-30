import type { MasterBarTickLookup } from '@coderline/alphatab/midi/MasterBarTickLookup';
import type { Beat } from '@coderline/alphatab/model/Beat';
import type { Note } from '@coderline/alphatab/model/Note';

/**
 * Where a generated note event comes from in the score.
 * @public
 */
export class MidiNoteSource {
    /**
     * The written beat that produces the event. Strokes of a trill or tremolo which run on
     * through a tie or slide keep the beat they started from, and a bar with a simile mark
     * names the beat of the bar it copies.
     */
    public readonly beat: Beat;

    /**
     * The written note that produces the event, null if the beat produces it without one (dead slap).
     */
    public readonly note: Note | null;

    /**
     * The entry of {@link MidiTickLookup.masterBars} for the bar being played. Each pass of a
     * repeated bar has its own entry. Null if a beat or note is generated on its own.
     */
    public readonly playedBar: MasterBarTickLookup | null;

    /**
     * The midi ticks at which the beat starts playing, in the same time as the start of the note
     * event (before any tick shift). Later strum strings and strokes start after it.
     */
    public readonly beatStart: number;

    public constructor(beat: Beat, note: Note | null, playedBar: MasterBarTickLookup | null, beatStart: number) {
        this.beat = beat;
        this.note = note;
        this.playedBar = playedBar;
        this.beatStart = beatStart;
    }
}
