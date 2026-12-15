/*
 * The site's one route list. The sidebar, the drawer, the filter and the previous/next links
 * all read it, so a page is added here and nowhere else. `bare` marks a full-screen layout
 * specimen (it fills the viewport itself), which is shown without the site's chrome.
 */
export interface NavItem {
	href: string;
	title: string;
	bare?: boolean;
}

export interface NavGroup {
	title: string;
	items: NavItem[];
}

export const nav: NavGroup[] = [
	{
		title: 'Foundations',
		items: [
			{ href: '/', title: 'Tokens and themes' },
			{ href: '/reference/focus-room', title: 'Focus room' },
			{ href: '/reference/links', title: 'Links' }
		]
	},
	{
		title: 'Components',
		items: [
			{ href: '/reference/actions', title: 'Button and ButtonRow' },
			{ href: '/reference/containers', title: 'Card and Grid' },
			{ href: '/reference/forms', title: 'Form controls' },
			{ href: '/reference/combobox', title: 'Combobox' },
			{ href: '/reference/google-signin', title: 'GoogleSignIn' },
			{ href: '/reference/pagination', title: 'Pagination' }
		]
	},
	{
		title: 'Game components',
		items: [
			{ href: '/game', title: 'Overview' },
			{ href: '/game/dice', title: 'DiceThemePicker' },
			{ href: '/game/gamecard', title: 'GameCard' },
			{ href: '/game/hud', title: 'Hud' },
			{ href: '/game/toasts', title: 'ToastRegion' },
			{ href: '/game/kit', title: 'Screen kit' },
			{ href: '/game/static', title: 'StaticPage', bare: true },
			{ href: '/game/error', title: 'ErrorScreen', bare: true },
			{ href: '/game/play', title: 'GameLayout', bare: true }
		]
	}
];

export const pages: NavItem[] = nav.flatMap((group) => group.items);

/** The route with its trailing slash dropped, so `/game/` and `/game` are one page */
export const normalise = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);
