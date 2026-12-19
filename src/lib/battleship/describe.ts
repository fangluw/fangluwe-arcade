import {
	BATTLESHIP_SIZE,
	coordinateLabel,
	isPlaced,
	isSunk,
	shipCells,
	type BattleshipBoard,
	type Ship,
	type ShipDirection
} from '@fangluw/arcade-core';
import type { BattleSummary, BattleView, ShotView } from './types';

export type ShipPart = 'bow' | 'mid' | 'stern';
export type SquareKind = 'water' | 'miss' | 'hit' | 'sunk' | 'ship';
export type SquareMark = {
	kind: SquareKind;
	ship: string | null;
	direction: ShipDirection | null;
	part: ShipPart | null;
};
export type RosterShip = { name: string; length: number; sunk: boolean; hits: number | null; where: string | null };

type HasPlayers = { players: { username: string }[] };

export const COLUMNS = Array.from({ length: BATTLESHIP_SIZE }, (_, i) => String.fromCharCode(65 + i));
export const ROWS = Array.from({ length: BATTLESHIP_SIZE }, (_, i) => i);

export function shipTitle(name: string): string {
	return name.charAt(0).toUpperCase() + name.slice(1);
}

export function playerName(game: HasPlayers, seat: number | null): string {
	return (seat === null ? undefined : game.players[seat]?.username) ?? 'your opponent';
}

export function matchTitle(game: HasPlayers): string {
	if (game.players.length < 2) return `${playerName(game, 0)}'s game`;
	return `${playerName(game, 0)} vs ${playerName(game, 1)}`;
}

export function boardSquares(board: BattleshipBoard): SquareMark[][] {
	const owners: ({ ship: Ship; part: ShipPart } | null)[][] = ROWS.map(() =>
		Array<{ ship: Ship; part: ShipPart } | null>(BATTLESHIP_SIZE).fill(null)
	);
	const sunk = new Set<Ship>();

	for (const ship of board.ships) {
		if (isSunk(board, ship)) sunk.add(ship);
		const cells = shipCells(ship);
		cells.forEach(({ x, y }, i) => {
			owners[y][x] = { ship, part: i === 0 ? 'bow' : i === cells.length - 1 ? 'stern' : 'mid' };
		});
	}

	return board.shots.map((row, y) =>
		row.map((shot, x): SquareMark => {
			const owner = owners[y][x];
			const where = owner
				? { ship: owner.ship.name, direction: owner.ship.direction ?? null, part: owner.part }
				: { ship: null, direction: null, part: null };

			if (owner && sunk.has(owner.ship)) return { kind: 'sunk', ...where };
			if (shot === 'hit') return { kind: 'hit', ...where };
			if (shot === 'miss') return { kind: 'miss', ...where };
			if (owner) return { kind: 'ship', ...where };
			return { kind: 'water', ...where };
		})
	);
}

export function squareLabel(square: SquareMark, x: number, y: number, own = false): string {
	const name = coordinateLabel(x, y);
	switch (square.kind) {
		case 'water':
			return own ? `${name}, open water` : `${name}, not fired at`;
		case 'miss':
			return `${name}, miss`;
		case 'hit':
			return own && square.ship ? `${name}, hit on your ${square.ship}` : `${name}, hit`;
		case 'sunk':
			return `${name}, sunk ${square.ship}`;
		default:
			return own ? `${name}, your ${square.ship}` : `${name}, ${square.ship}`;
	}
}

export function fleetRoster(board: BattleshipBoard): RosterShip[] {
	return board.ships.map((ship) => {
		const cells = shipCells(ship);
		const first = cells[0];
		const last = cells[cells.length - 1];
		return {
			name: ship.name,
			length: ship.length,
			sunk: isSunk(board, ship),
			hits: isPlaced(ship) ? cells.filter(({ x, y }) => board.shots[y][x] === 'hit').length : null,
			where: isPlaced(ship)
				? `${coordinateLabel(first.x, first.y)} to ${coordinateLabel(last.x, last.y)}`
				: null
		};
	});
}

export function countShots(board: BattleshipBoard): { hits: number; misses: number } {
	const shots = board.shots.flat();
	return {
		hits: shots.filter((shot) => shot === 'hit').length,
		misses: shots.filter((shot) => shot === 'miss').length
	};
}

export function boardSummary(board: BattleshipBoard, owner: string): string {
	const afloat = board.ships.filter((ship) => !isSunk(board, ship)).length;
	const { hits, misses } = countShots(board);
	return `${owner}: ${afloat} of ${board.ships.length} ships afloat, ${hits} ${hits === 1 ? 'hit' : 'hits'} and ${misses} ${misses === 1 ? 'miss' : 'misses'} taken.`;
}

export function statusMessage(game: BattleSummary): string {
	const { you, status } = game;
	const opponent = you === null ? null : playerName(game, 1 - you);
	const winner = game.winner ?? 0;

	if (status === 'waiting') {
		return you === 0
			? 'Waiting for an opponent to join.'
			: `${playerName(game, 0)} is waiting for an opponent.`;
	}
	if (status === 'active') {
		if (you === null) return `${playerName(game, game.turn)} is taking aim.`;
		return game.yourTurn
			? 'Your turn. Pick a square on the enemy board.'
			: `${opponent}'s turn. Waiting for them to fire.`;
	}
	if (you === null) {
		return `${playerName(game, winner)} won by sinking every ship in ${playerName(game, 1 - winner)}'s fleet.`;
	}
	return game.winner === you
		? `You won! You sank all five of ${opponent}'s ships.`
		: `You lost. ${opponent} sank your whole fleet.`;
}

export function describeShot(game: HasPlayers & { you: number | null }, shot: ShotView): string {
	const square = coordinateLabel(shot.x, shot.y);
	const shooter = shot.seat === game.you ? 'You' : playerName(game, shot.seat);
	const target = 1 - shot.seat;
	const owner = target === game.you ? 'your' : `${playerName(game, target)}'s`;

	if (shot.result === 'miss') return `${shooter} fired at ${square} and missed.`;
	if (shot.sunk) return `${shooter} fired at ${square}: hit, and sank ${owner} ${shot.sunk}.`;
	return `${shooter} fired at ${square}: hit.`;
}

export function describeUpdate(before: BattleView, after: BattleView): string {
	const parts: string[] = [];
	if (before.status === 'waiting' && after.status !== 'waiting' && after.you !== null) {
		parts.push(`${playerName(after, 1 - after.you)} joined the game.`);
	}
	for (const shot of after.shots.slice(before.shots.length)) parts.push(describeShot(after, shot));
	parts.push(statusMessage(after));
	return parts.join(' ');
}

export function summaryStatus(game: BattleSummary): string {
	if (game.status === 'waiting') return game.you === 0 ? 'Waiting for an opponent' : 'Open to join';
	if (game.status === 'active') {
		if (game.you === null) return 'In progress';
		return game.yourTurn ? 'Your turn' : 'Their turn';
	}
	const winner = game.winner ?? 0;
	if (game.you === null) return `${playerName(game, winner)} won`;
	return game.winner === game.you ? 'You won' : 'You lost';
}

export function freshSquares(game: BattleView, fromShot: number): Map<string, number>[] {
	const marks = [new Map<string, number>(), new Map<string, number>()];
	game.shots.slice(fromShot).forEach((shot, i) => {
		const target = 1 - shot.seat;
		const delay = i * 500;
		marks[target].set(`${shot.x},${shot.y}`, delay);

		const ship = shot.sunk ? game.boards[target]?.ships.find((s) => s.name === shot.sunk) : undefined;
		if (ship) {
			for (const { x, y } of shipCells(ship)) marks[target].set(`${x},${y}`, delay);
		}
	});
	return marks;
}
