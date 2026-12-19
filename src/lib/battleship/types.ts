import type { BattleshipBoard, Shot } from '@fangluw/arcade-core';

export type BattleStatus = 'waiting' | 'active' | 'finished';
export type ShotView = { seat: number; x: number; y: number; result: Shot; sunk: string | null };

export type BattleSummary = {
	id: string;
	status: BattleStatus;
	vsAi: boolean;
	players: { username: string; ai: boolean }[];
	you: number | null;
	turn: number | null;
	winner: number | null;
	yourTurn: boolean;
	canJoin: boolean;
	createdAt: string;
	updatedAt: string;
};

export type BattleView = BattleSummary & {
	boards: (BattleshipBoard | null)[];
	shots: ShotView[];
	version: number;
};

export type BattleLobby = { waiting: BattleSummary[]; mine: BattleSummary[]; finished: BattleSummary[] };
