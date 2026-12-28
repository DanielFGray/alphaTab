import type { PropertyDefinition } from '@coderline/alphatab-alphatex/types';

export const empty: PropertyDefinition = {
    property: 'empty',
    snippet: 'empty',
    shortDescription: 'Empty Beat',
    longDescription:
        'Marks a rest as an empty placeholder beat, which shows no rest symbol. Used to hold changes like the volume in an otherwise empty bar.',
    signatures: [
        {
            parameters: []
        }
    ],
    examples: `
        r { empty volume 8 }
        `
};
