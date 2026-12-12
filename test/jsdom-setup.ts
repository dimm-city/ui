// Setup for the jsdom tests. jsdom has no Web Animations, and Svelte's transitions call
// element.animate: this stub ends each animation at once.
Element.prototype.animate ??= function () {
	const animation = {
		onfinish: null as null | (() => void),
		finished: Promise.resolve(),
		cancel() {},
		play() {},
		pause() {},
		currentTime: 0
	};
	queueMicrotask(() => animation.onfinish?.());
	return animation as unknown as Animation;
};
