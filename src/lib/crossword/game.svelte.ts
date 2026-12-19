import {
	buildPuzzle,
	otherDirection,
	type CrosswordCellData,
	type CrosswordDirection,
	type Entry,
	type PuzzleDefinition
} from './puzzle';

export class CrosswordGame {
	size: number;
	cells: CrosswordCellData[];
	across: Entry[];
	down: Entry[];
	#entriesById: Map<string, Entry>;

	direction = $state<CrosswordDirection>('across');
	activeIndex = $state(-1);
	letters = $state<string[]>([]);
	revealed = $state(false);
	focusRequest = $state(0);

	activeEntry = $derived(this.entryAt(this.activeIndex, this.direction));
	crossingEntry = $derived(this.entryAt(this.activeIndex, otherDirection(this.direction)));
	activeCells = $derived(new Set(this.activeEntry?.cells ?? []));

	solved = $derived(this.#isSolved());

	constructor(definition: PuzzleDefinition) {
		const puzzle = buildPuzzle(definition);
		this.size = puzzle.size;
		this.cells = puzzle.cells;
		this.across = puzzle.across;
		this.down = puzzle.down;
		this.#entriesById = new Map(puzzle.entries.map((entry) => [entry.id, entry]));

		this.letters = puzzle.cells.map(() => '');
		this.activeIndex = puzzle.cells.find((cell) => !cell.block)?.index ?? -1;
	}

	entryAt(index: number, direction: CrosswordDirection): Entry | null {
		const id = this.cells[index]?.[direction];
		return id ? (this.#entriesById.get(id) ?? null) : null;
	}

	displayAt(index: number): string | null {
		return this.revealed ? this.cells[index].solution : this.letters[index];
	}

	select(index: number, toggleIfActive = false): void {
		if (index !== this.activeIndex) this.#activate(index);
		else if (toggleIfActive) this.toggleDirection();
	}

	selectEntry(entry: Entry): void {
		this.direction = entry.direction;
		this.activeIndex = entry.cells.find((index) => !this.letters[index]) ?? entry.cells[0];
		this.focusRequest += 1;
	}

	toggleDirection(): void {
		const next = otherDirection(this.direction);
		if (this.entryAt(this.activeIndex, next)) this.direction = next;
	}

	move(rowStep: number, colStep: number): void {
		const axis = colStep !== 0 ? 'across' : 'down';
		if (axis !== this.direction && this.entryAt(this.activeIndex, axis)) {
			this.direction = axis;
			return;
		}

		const { row, col } = this.cells[this.activeIndex];
		for (
			let r = row + rowStep, c = col + colStep;
			r >= 0 && r < this.size && c >= 0 && c < this.size;
			r += rowStep, c += colStep
		) {
			const cell = this.cells[r * this.size + c];
			if (!cell.block) {
				this.#activate(cell.index);
				return;
			}
		}
	}

	type(index: number, letter: string): void {
		if (this.revealed) return;
		this.select(index);
		this.letters[index] = letter;
		if (letter) this.#step(1);
	}

	backspace(): void {
		if (this.revealed) return;
		if (this.letters[this.activeIndex]) {
			this.letters[this.activeIndex] = '';
			return;
		}
		this.#step(-1);
		this.letters[this.activeIndex] = '';
	}

	erase(): void {
		if (!this.revealed) this.letters[this.activeIndex] = '';
	}

	toggleReveal(): void {
		this.revealed = !this.revealed;
	}

	clear(): void {
		this.letters = this.cells.map(() => '');
		this.revealed = false;
	}

	#isSolved(): boolean {
		return this.cells.every((cell) => cell.block || this.letters[cell.index] === cell.solution);
	}

	#activate(index: number): void {
		this.activeIndex = index;
		if (!this.entryAt(index, this.direction)) this.direction = otherDirection(this.direction);
	}

	#step(delta: number): void {
		const cells = this.activeEntry?.cells;
		if (!cells) return;
		const next = cells[cells.indexOf(this.activeIndex) + delta];
		if (next !== undefined) this.activeIndex = next;
	}
}
