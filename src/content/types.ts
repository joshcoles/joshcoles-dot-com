/**
 * Shape of all site content. Components read only from these types, so the static data in
 * site.ts can later be swapped for a database (e.g. Firestore) without touching the UI.
 */

export interface SiteLink {
	label: string;
	href: string;
	/** Opens in a new tab and shows ↗ instead of →. */
	external?: boolean;
}

/** Background colour of a pill badge or image placeholder, named after the theme tokens. */
export type Tone = 'accent' | 'ember' | 'line' | 'canvas';

export interface Tag {
	label: string;
	/** Filled accent pill instead of the default outlined one. */
	highlight?: boolean;
}

export interface ImageSlot {
	alt: string;
	/** Path under /public. Until set, a labelled placeholder is shown. */
	src?: string;
	/** CSS object-position for the crop focus, e.g. '60% 40%'. Defaults to center. */
	position?: string;
	/** What the photo should be, shown on the placeholder. */
	brief: string;
	tone: Tone;
}

export interface Employer {
	name: string;
	years: string;
}

export interface StatusCard {
	tag: string;
	tone: Tone;
	title: string;
	body: string;
	link?: SiteLink;
}

export interface Activity {
	id: string;
	title: string;
	body: string;
	tags?: Tag[];
	link?: SiteLink;
	image: ImageSlot;
}

export interface Role {
	title: string;
	company: string;
	location: string;
	dates: string;
	summary: string;
	highlights: string[];
}

export interface SiteContent {
	person: {
		name: string;
		location: string;
		timezone: string;
		email: string;
		linkedin: string;
		/** Path under /public. Leave unset until the PDF exists; resume links then fall back to /work. */
		resumePdf?: string;
	};
	meta: {
		title: string;
		description: string;
		url: string;
		/** Google Analytics 4 measurement ID. Only loads on the live domain. */
		analyticsId?: string;
	};
	nav: SiteLink[];
	hero: {
		availability: string;
		availabilityShort: string;
		headline: string;
		intro: string;
		primaryCta: SiteLink;
		secondaryCta: SiteLink;
		image: ImageSlot;
	};
	workStrip: {
		label: string;
		employers: Employer[];
		link: SiteLink;
	};
	rightNow: {
		label: string;
		heading: string;
		updated: string;
		cards: StatusCard[];
	};
	thingsIDo: {
		label: string;
		heading: string;
		intro: string;
		activities: Activity[];
	};
	offTheClock: {
		label: string;
		heading: string;
		body: string;
		interests: string[];
		education: string[];
		languages: string[];
		images: [ImageSlot, ImageSlot, ImageSlot];
	};
	contact: {
		heading: string;
		body: string;
	};
	footer: {
		/** Optional line on the right of the footer. Leave empty to hide it. */
		note: string;
	};
	work: {
		heading: string;
		intro: string;
		roles: Role[];
		earlier: string[];
	};
	notFound: {
		label: string;
		heading: string;
		body: string;
		links: SiteLink[];
	};
}
