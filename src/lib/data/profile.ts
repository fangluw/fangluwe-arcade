export type Card = { title: string; subtitle: string; body: string };
export type ContactLink = { href: string; label: string };

export const bio = {
	avatar: '/images/blank-avatar-photo.webp',
	avatarAlt: 'Headshot picture',
	text: 'Luwei (Carmen) Fang is a MS in Computer Science student at Northeastern University. Currently looking for full time software engineering opportunities.'
} as const;

export const experience: Card[] = [
	{
		title: 'Kumo Capital',
		subtitle: 'AI Engineering Intern, Jun - Aug 2026',
		body: 'Built a scoring frontend to improve real estate acquisition processes.'
	}
];

export const education: Card[] = [
	{
		title: 'Northeastern University',
		subtitle: 'M.S. in Computer Science, expected graduation Dec 2026',
		body: 'Merit scholarship.'
	}
];

export const contactLinks: ContactLink[] = [
	{
		href: 'mailto:fang.luw@northeastern.edu',
		label: 'Email me at fang.luw@northeastern.edu'
	},
	{ href: 'https://github.com/fangluw', label: 'My GitHub profile' },
	{ href: 'https://www.linkedin.com/in/carmenfang/', label: 'My LinkedIn profile' }
];
