import { ScoreLoader } from '@coderline/alphatab/importer/ScoreLoader';
import { UnsupportedFormatError } from '@coderline/alphatab/importer/UnsupportedFormatError';
import { describe, expect, it } from 'vitest';

describe('ScoreLoaderShortInput', () => {
    // all shorter than the 31 byte version field of a Guitar Pro 3-5 file
    function load(text: string) {
        return ScoreLoader.loadScoreFromBytes(new TextEncoder().encode(text));
    }

    it.each(['3.3', '3.3.4 4.3.4', '\\tempo 90 . 3.3.1'])('loads %s as alphaTex', tex => {
        expect(load(tex).masterBars.length).toBe(1);
    });

    it.each(['', 'PK'])('reports "%s" as an unsupported format', text => {
        expect(() => load(text)).toThrow(UnsupportedFormatError);
    });
});
