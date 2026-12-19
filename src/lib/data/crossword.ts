import type { PuzzleDefinition } from '$lib/crossword/puzzle';

export const miniCrossword: PuzzleDefinition = {
	size: 7,
	entries: [
		{ number: 1, direction: 'across', row: 0, col: 0, answer: 'CROUTON', clue: 'Small toast cube' },
		{ number: 5, direction: 'across', row: 2, col: 0, answer: 'ATTIRES', clue: 'Tastier' },
		{ number: 6, direction: 'across', row: 4, col: 0, answer: 'BARKING', clue: 'Crazy pub next to Top Man?' },
		{ number: 7, direction: 'across', row: 6, col: 0, answer: 'ROOKERY', clue: 'A breeding-place of a species of crow' },

		{ number: 1, direction: 'down', row: 0, col: 0, answer: 'CHAMBER', clue: 'Room' },
		{ number: 2, direction: 'down', row: 0, col: 2, answer: 'ONTARIO', clue: 'Most populous province of Canada' },
		{ number: 3, direction: 'down', row: 0, col: 4, answer: 'TERMITE', clue: 'Emitter' },
		{ number: 4, direction: 'down', row: 0, col: 6, answer: 'NOSEGAY', clue: 'Smell colourful flowers' }
	]
};
