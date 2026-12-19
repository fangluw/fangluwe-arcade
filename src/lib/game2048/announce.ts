import type { Direction } from '@fangluw/arcade-core';
import type { PlacedTile } from './tiles';

export type GameStatus = 'playing' | 'won' | 'over';
export type GameEvent =
	| { type: 'new'; seed: number; tiles: PlacedTile[] }
	| { type: 'move'; direction: Direction; points: number; spawned: PlacedTile | null }
	| { type: 'blocked'; direction: Direction }
	| { type: 'continue' };

export function describe(event: GameEvent | null, status: GameStatus, score: number): string {
	if (!event) return '';

	const parts: string[] = [];
	switch (event.type) {
		case 'new':
			parts.push(`New game, seed ${event.seed}. Score 0.`);
			if (event.tiles.length > 0) parts.push(`Starting tiles: ${event.tiles.map(place).join(' and ')}.`);
			break;
		case 'move':
			parts.push(`Moved ${event.direction}.`);
			if (event.points > 0) parts.push(`Merged for ${event.points} points.`);
			parts.push(`Score ${score}.`);
			if (event.spawned) parts.push(`New ${place(event.spawned)}.`);
			break;
		case 'blocked':
			parts.push(`Can't move ${event.direction}.`);
			break;
		case 'continue':
			parts.push(`Keep going. Score ${score}.`);
			break;
	}

	if (status === 'won') parts.push('You made 2048! Keep playing or start a new game.');
	if (status === 'over') parts.push(`Game over. No moves left. Final score ${score}.`);
	return parts.join(' ');
}

function place({ row, col, value }: PlacedTile): string {
	return `${value} at row ${row + 1}, column ${col + 1}`;
}
