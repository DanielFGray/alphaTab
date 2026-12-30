import { ScoreLoader } from '@coderline/alphatab/importer/ScoreLoader';
import { MidiFileGenerator } from '@coderline/alphatab/midi/MidiFileGenerator';
import type { Beat } from '@coderline/alphatab/model/Beat';
import type { Score } from '@coderline/alphatab/model/Score';
import { FlatMidiEventGenerator, FlatNoteEvent } from 'test/audio/FlatMidiEventGenerator';
import { describe, expect, it } from 'vitest';

describe('MidiNoteSource', () => {
    const notesOf = (score: Score): FlatNoteEvent[] => {
        const handler = new FlatMidiEventGenerator();
        new MidiFileGenerator(score, null, handler).generate();
        return handler.midiEvents.filter(e => e instanceof FlatNoteEvent) as FlatNoteEvent[];
    };

    const beatName = (beat: Beat): string => `${beat.voice.bar.index}.${beat.voice.index}.${beat.index}`;

    /**
     * One line per note event: `key@tick from bar.voice.beat[/string] played bar:pass, beatStart`.
     */
    const sources = (tex: string): string[] =>
        notesOf(ScoreLoader.loadAlphaTex(tex)).map(e => {
            const s = e.source!;
            const note = s.note === null ? '' : `/${s.note.string}`;
            const bar = s.playedBar!;
            return `${e.key}@${e.tick} ${beatName(s.beat)}${note} bar ${bar.masterBar.index}:${bar.repeatPass} beat ${s.beatStart}`;
        });

    it('tells apart equal keys of two voices', () => {
        expect(sources('\\voice 0.6.4 0.6.4 \\voice 0.6.2')).toEqual([
            '40@0 0.0.0/1 bar 0:0 beat 0',
            '40@960 0.0.1/1 bar 0:0 beat 960',
            '40@0 0.1.0/1 bar 0:0 beat 0'
        ]);
    });

    it('keeps the beat start of delayed strum strings', () => {
        const lines = sources('(0.6 2.5 2.4).4{bd}');
        expect(lines.map(l => l.slice(l.indexOf(' ') + 1))).toEqual([
            '0.0.0/1 bar 0:0 beat 0',
            '0.0.0/2 bar 0:0 beat 0',
            '0.0.0/3 bar 0:0 beat 0'
        ]);
        expect(lines[2].startsWith('52@0 ')).toBe(false);
    });

    it('has no note for a dead slap', () => {
        const lines = sources('r.4 ().4{ds}');
        expect(lines.length).toBe(6);
        expect(new Set(lines.map(l => l.slice(l.indexOf(' ') + 1)))).toEqual(new Set(['0.0.1 bar 0:0 beat 960']));
    });

    it('names the ornamented note on every ornament stroke', () => {
        const lines = sources('0.6{turn}.2');
        expect(lines.length).toBe(4);
        expect(lines.every(l => l.endsWith(' 0.0.0/1 bar 0:0 beat 0'))).toBe(true);
    });

    it.each(['0.6{tr 2 32}.2 0.6{t}.2', '0.6.2{tp 3} 0.6{t}.2', '0.6{sl}.2{tp 3} 5.6.2'])(
        'names the origin of strokes that run through a tie or slide: %s',
        tex => {
            const lines = sources(tex);
            // strokes go on past the second beat's start
            expect(lines.some(l => Number(l.split(' ')[0].split('@')[1]) > 1920)).toBe(true);
            expect(lines.every(l => l.endsWith(' 0.0.0/1 bar 0:0 beat 0'))).toBe(true);
        }
    );

    it('names the rasgueado note on every stroke', () => {
        const lines = sources('r.4 (0.6 2.5).4{rasg ii}');
        expect(lines.length).toBeGreaterThan(2);
        expect(lines.every(l => / 0\.0\.1\/[12] bar 0:0 beat 960$/.test(l))).toBe(true);
    });

    it('names grace beats with their own start', () => {
        expect(sources('r.4 3.6{gr}.16 5.6.4')).toEqual([
            '43@840 0.0.1/1 bar 0:0 beat 840',
            '45@960 0.0.2/1 bar 0:0 beat 960'
        ]);
    });

    it('names the copied beat and the bar a simile mark plays it in', () => {
        expect(sources('0.6.1 | \\simile simple r.1')).toEqual([
            '40@0 0.0.0/1 bar 0:0 beat 0',
            '40@3840 0.0.0/1 bar 1:0 beat 3840'
        ]);
    });

    it('tells the occurrences of a repeated bar apart', () => {
        expect(sources('\\ro \\rc 2 0.6.1')).toEqual([
            '40@0 0.0.0/1 bar 0:0 beat 0',
            '40@3840 0.0.0/1 bar 0:1 beat 3840'
        ]);
    });

    it('has no played bar for a beat or note generated on its own', () => {
        const score = ScoreLoader.loadAlphaTex('0.6.4 2.6.4');
        const beat = score.tracks[0].staves[0].bars[0].voices[0].beats[1];
        const handler = new FlatMidiEventGenerator();
        const generator = new MidiFileGenerator(score, null, handler);
        generator.generate();
        handler.midiEvents = [];
        generator.generateSingleBeat(beat);
        generator.generateSingleNote(beat.notes[0]);
        const notes = handler.midiEvents.filter(e => e instanceof FlatNoteEvent) as FlatNoteEvent[];
        expect(notes.length).toBe(2);
        for (const e of notes) {
            expect(e.source!.beat).toBe(beat);
            expect(e.source!.note).toBe(beat.notes[0]);
            expect(e.source!.playedBar).toBe(null);
            expect(e.source!.beatStart).toBe(0);
        }
    });
});
