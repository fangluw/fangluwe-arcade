import { readJSON, writeJSON } from './storage';

const STATS_KEY = 'arcade:2048:stats';

export const stats = $state({ best: 0 });

let loaded = false;

export function loadStats(): void {
	loaded = true;
	const saved = readJSON(STATS_KEY);
	const best = typeof saved === 'object' && saved !== null && 'best' in saved ? saved.best : undefined;
	if (typeof best === 'number' && Number.isInteger(best) && best > stats.best) {
		stats.best = best;
	}
}

export function recordScore(score: number): void {
	if (!loaded) loadStats();
	if (score <= stats.best) return;
	stats.best = score;
	writeJSON(STATS_KEY, { best: stats.best });
}
