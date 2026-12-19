export const site = {
	title: "Carmen's Website",
	homeTitle: "Carmen's Website For CS5610",
	updated: 'Nov 2026'
};

export const games = [
	{
		id: 'crossword',
		href: '/crossword',
		navLabel: 'Crossword',
		title: 'Mini Crossword',
		linkText: 'Play the mini crossword'
	},
	{
		id: '2048',
		href: '/2048',
		navLabel: '2048',
		title: '2048',
		linkText: 'Play 2048'
	},
	{
		id: 'battleship',
		href: '/games/battleship',
		navLabel: 'Battleship',
		title: 'Battleship',
		linkText: 'Play Battleship against a friend or the computer'
	},
	{
		id: 'liars-dice',
		href: '/games/liars-dice',
		navLabel: "Liar's Dice",
		title: "Liar's Dice",
		linkText: "Play Liar's Dice with 3 to 6 players"
	}
] as const;

export const navItems = [
	{ href: '/', label: 'Home' },
	...games.map((game) => ({ href: game.href, label: game.navLabel })),
	{ href: '/about', label: 'About' },
	{ href: '/contact', label: 'Contact' }
] as const;

export type NavHref = (typeof navItems)[number]['href'];
