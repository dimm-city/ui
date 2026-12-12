import type { Attachment } from 'svelte/attachments';

/** Whether more content lies above or below the visible part of a scroller */
export interface ScrollEdges {
	above: boolean;
	below: boolean;
}

/**
 * An attachment that tells its caller whether a scroller has content past its top or bottom
 * edge, on scroll and whenever it or its content changes size. From the Solo RPG's
 * scrollEdges action. Not exported from the package.
 */
export function scrollEdges(onchange: (edges: ScrollEdges) => void): Attachment<HTMLElement> {
	return (node) => {
		const update = () =>
			onchange({
				above: node.scrollTop > 2,
				below: node.scrollTop + node.clientHeight < node.scrollHeight - 2
			});
		node.addEventListener('scroll', update, { passive: true });
		// A size change is answered on the next frame: answering inside the observer's callback
		// can change the layout it is still delivering ("ResizeObserver loop" errors)
		let frame = 0;
		const later = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(update);
		};
		const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(later);
		observer?.observe(node);
		for (const child of node.children) observer?.observe(child);
		update();
		return () => {
			node.removeEventListener('scroll', update);
			observer?.disconnect();
			cancelAnimationFrame(frame);
		};
	};
}
