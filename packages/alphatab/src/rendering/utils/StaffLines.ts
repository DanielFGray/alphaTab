/**
 * The staff lines of one drawn bar, for hit testing positions which hold no element:
 * an empty string of a tablature, or a line or space without a note.
 * @public
 */
export class StaffLines {
    /**
     * The notation the bar is drawn in: `score`, `tab`, `slash` or `numbered`. A staff showing
     * several notations has one bounds entry per notation for the same bar.
     */
    public notation: string;

    /**
     * The y-position of the center of the topmost drawn line.
     */
    public firstLineY: number;

    /**
     * The distance between two neighboring lines. Note heads sit on lines and halfway between them.
     */
    public lineSpacing: number;

    /**
     * The number of drawn lines: the strings of a tablature, or the lines of the staff.
     */
    public lineCount: number;

    public scaleWith(scale: number) {
        this.firstLineY *= scale;
        this.lineSpacing *= scale;
    }

    public constructor(notation: string = '', firstLineY: number = 0, lineSpacing: number = 0, lineCount: number = 0) {
        this.notation = notation;
        this.firstLineY = firstLineY;
        this.lineSpacing = lineSpacing;
        this.lineCount = lineCount;
    }
}
