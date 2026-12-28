import type { SiteContent } from './types';

/**
 * The starting content for a new database (`npm run db:seed`). The live site reads Postgres, so
 * editing this file does NOT change joshcoles.com. Drafted from the "Master Career Profile (Source of Truth)" doc and the
 * "Josh Coles Site Wireframe" design (v2, home base).
 */
export const site: SiteContent = {
	person: {
		name: 'Josh Coles',
		location: 'Charlottetown, PEI',
		timezone: 'Atlantic time',
		email: 'josh@joshcoles.com',
		linkedin: 'https://www.linkedin.com/in/joshcoles/',
	},

	meta: {
		title: 'Josh Coles · Developer in Charlottetown, PEI',
		description:
			'Software developer in Charlottetown, PEI, with nearly 10 years of frontend and full-stack experience, and co-owner of Glenaladale Disc Golf.',
		url: 'https://joshcoles.com',
		// Google Analytics 4 measurement ID. Public by design (it ships in the page).
		analyticsId: 'G-EMW78LM3NM',
	},

	nav: [{ label: 'Work History', href: '/work' }],

	hero: {
		availability: 'Open to work · Remote · Charlottetown, PEI',
		availabilityShort: 'Open to work · Remote · PEI',
		headline:
			"Hi, I'm Josh. I'm a software developer, and I run a disc golf course on Prince Edward Island.",
		intro: "I'm a frontend-leaning developer with nearly 10 years of experience in the industry, most recently in SaaS. Away from the keyboard I co-own Glenaladale Disc Golf Course, and I live in Charlottetown with my wife Emma and my dog, Toby.",
		primaryCta: { label: 'Say hello', href: '/#contact' },
		secondaryCta: { label: "What I'm looking for", href: '/#now' },
		image: {
			alt: 'Josh in a cap and yellow t-shirt, standing near a disc golf basket on a wooded course',
			src: '/images/hero.webp',
			position: '50% 30%',
			brief: 'Portrait of Josh (5:6)',
			tone: 'ember',
		},
	},

	workStrip: {
		label: "Where I've built things",
		employers: [
			{ name: 'Maximus Canada', years: '2025–26' },
			{ name: 'Sensei Labs', years: '2020–24' },
			{ name: 'Widerfunnel', years: '2018–19' },
		],
		link: { label: 'Full work history', href: '/work' },
	},

	rightNow: {
		label: 'Right now',
		heading: "What I'm up to",
		updated: 'Updated December 2026',
		cards: [
			{
				tag: 'Looking',
				tone: 'accent',
				title: 'My next role',
				body: "Frontend, full-stack and product roles, remote or on PEI. I'm also open to anything that I find interesting, including outside of tech.",
				link: { label: 'Get in touch', href: '/#contact' },
			},
			{
				tag: 'Building',
				tone: 'ember',
				title: 'A disc golf course for Charlottetown',
				body: "We're designing and building a new course with the City of Charlottetown. It's under development now, with plans to open in spring 2027.",
				link: { label: 'Disc golf', href: '/#disc-golf' },
			},
			{
				tag: 'Running',
				tone: 'line',
				title: 'Glenaladale Disc Golf Course',
				body: "Our 18-hole course draws thousands of visitors a year. It's the off-season, so we're planning next year's leagues and events.",
				link: {
					label: 'Glenaladale website',
					href: 'https://www.glenaladalediscgolf.com',
					external: true,
				},
			},
		],
	},

	thingsIDo: {
		label: 'Things I do',
		heading: 'From the keyboard to the course',
		intro: "I like to keep busy. Sometimes that's doing things on the internet, other times cutting grass at the course.",
		activities: [
			{
				id: 'code',
				title: 'Code',
				body: "Frontend and full-stack work on SaaS products, from a healthcare claims platform to enterprise transformation tools. In recent years I've made the switch to an agentic, AI-first workflow and I plan on continuing to ride that wave.",
				tags: [
					{ label: 'Next.js' },
					{ label: 'TypeScript' },
					{ label: 'Python' },
					{ label: 'Lit' },
				],
				link: { label: "What I've built", href: '/work' },
				image: {
					alt: 'Josh as a kid, smiling at a beige desktop computer with a CRT monitor',
					src: '/images/young-computer.webp',
					position: '50% 55%',
					brief: 'Code (a product screenshot or workspace shot)',
					tone: 'ember',
				},
			},
			{
				id: 'disc-golf',
				title: 'Disc golf',
				body: "I'm one of three co-owners of Glenaladale Disc Golf. I manage membership packages, leagues, merch and tournament planning, and share course design and upkeep duties with my partners Patrick and Andrew. We're currently building a new course for the City of Charlottetown.",
				tags: [
					{ label: '38th in Canada', highlight: true },
					{ label: 'City of Charlottetown build' },
				],
				link: { label: "What's happening now", href: '/#now' },
				image: {
					alt: 'A drone view down a fairway at Glenaladale Disc Golf Course, with the basket among the trees',
					src: '/images/glenaladale-hole.webp',
					position: '60% 60%',
					brief: 'Glenaladale course (aerial or signature hole)',
					tone: 'line',
				},
			},
			{
				id: 'design',
				title: 'Design',
				body: "I love sports aesthetics and often find myself designing team jerseys or logos in the ultimate frisbee community. I also create all of Glenaladale's content, and lead the art direction when we outsource work like our main logo or disc stamps.",
				image: {
					alt: "Four of Josh's designs: a Fall Doubles league poster and a 2026 disc release promo for Glenaladale, a hoodie for the Red Island Beach Ultimate Tournament, and red tree-root jerseys worn by an ultimate team",
					src: '/images/design-collage.webp',
					brief: 'Design collage (logos, jerseys, course graphics)',
					tone: 'accent',
				},
			},
			{
				id: 'home-and-away',
				title: 'Past lives',
				body: 'Before tech I worked in tourism, including starting a small historic tour company. After university I spent a year teaching English in Lyon, bartended and worked various coordinator roles.',
				tags: [
					{ label: 'Business: PEI Pedicab' },
					{ label: 'Taught English in France' },
					{ label: 'B.A. History and French' },
				],
				link: { label: 'The rest of me', href: '/#offclock' },
				image: {
					alt: "Josh's PEI Pedicab parked on the Charlottetown waterfront boardwalk, with the marina behind it",
					src: '/images/pedicab.webp',
					position: '65% 60%',
					brief: 'Pedicab or Charlottetown streetscape',
					tone: 'canvas',
				},
			},
		],
	},

	offTheClock: {
		label: 'Off the clock',
		heading: 'The rest of me',
		body: "When I'm offline I'm usually outside with Toby, playing hockey, disc golf or ultimate, or driving around PEI with my wife finding new things to eat.",
		interests: ['Disc golf', 'Ultimate frisbee', 'Hockey', 'Toby (dog)'],
		education: [
			'B.A. History and French (UPEI)',
			'Full Stack Web Development (Lighthouse Labs)',
		],
		languages: ['English', 'French'],
		images: [
			{
				alt: 'Toby, a scruffy grey schnauzer, posing cheek to cheek with Josh',
				src: '/images/toby.webp',
				position: '50% 45%',
				brief: 'Toby',
				tone: 'ember',
			},
			{
				alt: 'Josh as a kid in hockey gear, grinning on the ice',
				src: '/images/young-hockey.webp',
				position: '50% 30%',
				brief: 'Hockey',
				tone: 'line',
			},
			{
				alt: 'Josh throwing a disc on a disc golf course',
				src: '/images/disc-golf-throw.webp',
				position: '68% 40%',
				brief: 'Ultimate or disc golf',
				tone: 'canvas',
			},
		],
	},

	contact: {
		heading: 'Say hello',
		body: "I'm open to frontend, full-stack and product roles, and always up for a good conversation about disc golf courses.",
	},

	footer: {
		note: '',
	},

	work: {
		heading: 'Work history',
		intro: 'Five technical roles since 2017, the last two on large SaaS products. Before that, a decade of tourism, events and community work on the Island, which is where I learned to explain things to people.',
		roles: [
			{
				title: 'Programmer Analyst',
				company: 'Maximus Canada',
				location: 'Charlottetown, PEI',
				dates: 'June 2025 – November 2026',
				summary:
					'Built features for a healthcare SaaS platform covering claims, enrolment and drug information, on the modernization team.',
				highlights: [
					'Mostly frontend in Next.js, plus Python data transformers and full-stack tickets using FHIR, Structured Data Capture and server-driven UI.',
					'Set up pre-commit hooks and linting, co-led the move to an NX monorepo, and proposed the team-wide PR and ticket naming convention.',
					'Worked AI-first every day, including agentic programming and custom Copilot skills for the team.',
					'Onboarded new developers and helped run a developer hiring cycle.',
				],
			},
			{
				title: 'Senior Frontend Engineer I',
				company: 'Sensei Labs',
				location: 'Toronto (remote)',
				dates: 'January 2020 – July 2024',
				summary:
					'Feature development on Conductor, an enterprise transformation SaaS platform.',
				highlights: [
					'Led the Grid Builder as feature expert, through documentation and launch.',
					'Built task and file management, data grids, widget layouts, admin configuration, and chart and report tools.',
					'Modernized the stack (TypeScript, Redux, Webpack) and maintained the internal component library.',
					'Mentored junior developers and took part in backlog grooming and roadmap planning.',
				],
			},
			{
				title: 'Frontend Developer',
				company: 'Widerfunnel',
				location: 'Vancouver, BC',
				dates: 'February 2018 – August 2019',
				summary: 'Built A/B and multivariate test variations for enterprise clients.',
				highlights: [
					'Shipped experiments in JavaScript with Optimizely, Google Optimize and VWO.',
					'Ran code reviews, QA, and analytics and tracking setup.',
				],
			},
		],
		earlier: [
			'Frontend Developer, Forge and Smith (Vancouver), 2017',
			'Frontend Developer intern, Pivot & Pilot (Vancouver), 2017',
			'Co-owner, Glenaladale Disc Golf Course, 2021 – present',
			'Owner and operator, PEI Pedicab, 2014 – 2016',
		],
	},

	notFound: {
		label: '404',
		heading: 'Out of bounds',
		body: "That page doesn't exist, or it has moved. Take your penalty stroke and head back to the fairway.",
		links: [
			{ label: 'Back to home', href: '/' },
			{ label: 'See my work', href: '/work' },
		],
	},
};
