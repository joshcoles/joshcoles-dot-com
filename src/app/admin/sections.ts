import type { SiteContent } from '@/content/types';

/** The parts of the site, in the order they appear in the admin's menu. */
export const adminSections: { slug: string; title: string; key: keyof SiteContent }[] = [
	{ slug: 'right-now', title: 'Right now', key: 'rightNow' },
	{ slug: 'hero', title: 'Hero', key: 'hero' },
	{ slug: 'work-strip', title: 'Employers', key: 'workStrip' },
	{ slug: 'things-i-do', title: 'Things I do', key: 'thingsIDo' },
	{ slug: 'off-the-clock', title: 'Off the clock', key: 'offTheClock' },
	{ slug: 'contact', title: 'Contact', key: 'contact' },
	{ slug: 'work-history', title: 'Work history', key: 'work' },
	{ slug: 'person', title: 'Your details', key: 'person' },
	{ slug: 'nav', title: 'Navigation', key: 'nav' },
	{ slug: 'footer', title: 'Footer', key: 'footer' },
	{ slug: 'not-found', title: '404 page', key: 'notFound' },
	{ slug: 'meta', title: 'Search and sharing', key: 'meta' },
];
