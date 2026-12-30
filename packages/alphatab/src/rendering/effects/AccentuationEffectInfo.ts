import { AccentuationType } from '@coderline/alphatab/model/AccentuationType';
import type { Beat } from '@coderline/alphatab/model/Beat';
import type { Note } from '@coderline/alphatab/model/Note';
import { NotationElement } from '@coderline/alphatab/NotationSettings';
import type { BarRendererBase } from '@coderline/alphatab/rendering/BarRendererBase';
import { EffectBarGlyphSizing } from '@coderline/alphatab/rendering/EffectBarGlyphSizing';
import { EffectBandPlacementCategory, type EffectInfo } from '@coderline/alphatab/rendering/EffectInfo';
import { createNoteShouldCreateGlyph } from '@coderline/alphatab/rendering/effects/NoteEffectInfoBase';
import { AccentuationGlyph } from '@coderline/alphatab/rendering/glyphs/AccentuationGlyph';
import type { EffectGlyph } from '@coderline/alphatab/rendering/glyphs/EffectGlyph';
import { MusicFontGlyph } from '@coderline/alphatab/rendering/glyphs/MusicFontGlyph';

/**
 * The mark sitting on its baseline, centered on the beat.
 * @internal
 */
class AccentuationBandGlyph extends MusicFontGlyph {
    public constructor(accentuation: AccentuationType) {
        super(0, 0, 1, AccentuationGlyph._getSymbol(accentuation, true));
        this.center = true;
    }

    public override doLayout(): void {
        super.doLayout();
        this.offsetY = this.height;
    }
}

/**
 * The accent marks above a staff which has no note heads to carry them (tablature).
 * @internal
 */
export function createAccentuationEffectInfo(accentuation: AccentuationType): EffectInfo {
    return {
        effectId: `EffectAccentuation.${AccentuationType[accentuation]}`,
        notationElement: NotationElement.EffectAccentuation,
        hideOnMultiTrack: false,
        sizingMode: EffectBarGlyphSizing.SingleOnBeat,
        shouldCreateGlyph: createNoteShouldCreateGlyph((note: Note): boolean => note.accentuated === accentuation),
        createNewGlyph: (_renderer: BarRendererBase, _beat: Beat): EffectGlyph =>
            new AccentuationBandGlyph(accentuation),
        canExpand: (_from: Beat, _to: Beat): boolean => false,
        placementCategory: EffectBandPlacementCategory.NoteAttached
    };
}
