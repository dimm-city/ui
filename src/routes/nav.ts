/*
 * The site's one route list. The sidebar, the drawer, the filter, the previous/next links and
 * the tab's title all read it, so a page is added here and nowhere else. `bare` marks a
 * full-screen layout specimen (it fills the viewport itself), which is shown without the site's
 * chrome.
 */
export interface NavItem {
	href: string;
	title: string;
	bare?: boolean;
	/** The page takes a look from `?theme=`: the core's looks (it is `system` without one), or the
	 *  game theme's (night without one) */
	looks?: 'core' | 'game';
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
			{ href: '/reference/focus-room', title: 'Focus room', looks: 'core' },
			{ href: '/reference/links', title: 'Links' },
			{ href: '/reference/icons', title: 'Icons', looks: 'core' },
			{ href: '/reference/animations', title: 'Animations', looks: 'core' }
		]
	},
	{
		title: 'Components',
		items: [
			{ href: '/reference/actions', title: 'Button and ButtonRow' },
			{ href: '/reference/containers', title: 'Card and Grid' },
			{ href: '/reference/forms', title: 'Form controls', looks: 'core' },
			{ href: '/reference/combobox', title: 'Combobox', looks: 'core' },
			{ href: '/reference/google-signin', title: 'GoogleSignIn', looks: 'core' },
			{ href: '/reference/pagination', title: 'Pagination', looks: 'core' }
		]
	},
	{
		title: 'Game components',
		items: [
			{ href: '/game', title: 'Overview' },
			{ href: '/game/dice', title: 'DiceThemePicker', looks: 'game' },
			{ href: '/game/gamecard', title: 'GameCard', looks: 'game' },
			{ href: '/game/hud', title: 'Hud', looks: 'game' },
			{ href: '/game/toasts', title: 'ToastRegion', looks: 'game' },
			{ href: '/game/kit', title: 'Screen kit', looks: 'game' },
			{ href: '/game/book', title: 'Book pieces', looks: 'game' },
			{ href: '/game/static', title: 'StaticPage', bare: true },
			{ href: '/game/error', title: 'ErrorScreen', bare: true },
			{ href: '/game/play', title: 'GameLayout', bare: true }
		]
	}
];

export const pages: NavItem[] = nav.flatMap((group) => group.items);

/** The route with its trailing slash dropped, so `/game/` and `/game` are one page */
export const normalise = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);
