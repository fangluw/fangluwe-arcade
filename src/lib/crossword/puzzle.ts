export type CrosswordDirection = 'across' | 'down';
export type EntryDefinition = {
	number: number;
	direction: CrosswordDirection;
	row: number;
	col: number;
	answer: string;
	clue: string;
};
export type PuzzleDefinition = { size: number; entries: EntryDefinition[] };

export type CrosswordCellData = {
	index: number;
	row: number;
	col: number;
	solution: string | null;
	number: number | null;
	across: string | null;
	down: string | null;
	block: boolean;
	label: string;
};
export type Entry = EntryDefinition & { id: string; cells: number[]; name: string; clueText: string };
export type Puzzle = {
	size: number;
	cells: CrosswordCellData[];
	entries: Entry[];
	across: Entry[];
	down: Entry[];
};

const DIRECTION_NAMES: Record<CrosswordDirection, string> = { across: 'Across', down: 'Down' };

export function otherDirection(direction: CrosswordDirection): CrosswordDirection {
	return direction === 'across' ? 'down' : 'across';
}

export function buildPuzzle({ size, entries }: PuzzleDefinition): Puzzle {
	const cells: CrosswordCellData[] = Array.from({ length: size * size }, (_, index) => ({
		index,
		row: Math.floor(index / size),
		col: index % size,
		solution: null,
		number: null,
		across: null,
		down: null,
		block: false,
		label: ''
	}));

	const placed = entries.map((entry): Entry => {
		const id = `${entry.number}-${entry.direction}`;
		const answer = entry.answer.toUpperCase();

		const indexes = [...answer].map((letter, offset) => {
			const row = entry.row + (entry.direction === 'down' ? offset : 0);
			const col = entry.col + (entry.direction === 'across' ? offset : 0);
			if (row >= size || col >= size) {
				throw new Error(`${id} (${answer}) runs off the edge of the grid`);
			}

			const cell = cells[row * size + col];
			if (cell.solution && cell.solution !== letter) {
				throw new Error(
					`${id} (${answer}) puts ${letter} at row ${row + 1}, column ${col + 1}, which already has ${cell.solution}`
				);
			}
			cell.solution = letter;
			cell[entry.direction] = id;
			return cell.index;
		});

		cells[indexes[0]].number = entry.number;

		return {
			...entry,
			id,
			answer,
			cells: indexes,
			name: `${entry.number} ${DIRECTION_NAMES[entry.direction]}`,
			clueText: `${entry.clue} (${answer.length})`
		};
	});

	const byId = new Map(placed.map((entry) => [entry.id, entry]));

	for (const cell of cells) {
		cell.block = cell.solution === null;
		if (cell.block) continue;

		const parts = [`Row ${cell.row + 1}, column ${cell.col + 1}`];
		const across = cell.across ? byId.get(cell.across) : undefined;
		const down = cell.down ? byId.get(cell.down) : undefined;
		if (across) parts.push(across.name);
		if (down) parts.push(down.name);
		cell.label = parts.join(', ');
	}

	const byNumber = (a: Entry, b: Entry) => a.number - b.number;

	return {
		size,
		cells,
		entries: placed,
		across: placed.filter((entry) => entry.direction === 'across').sort(byNumber),
		down: placed.filter((entry) => entry.direction === 'down').sort(byNumber)
	};
}
