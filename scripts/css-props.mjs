import postcss from 'postcss';

/**
 * Every custom property a stylesheet declares, keyed by where it applies: the enclosing @media
 * queries and the rule's selector, then the property name. Values are trimmed and their
 * whitespace collapsed, so formatting differences do not count.
 * @param {string} css
 * @returns {Map<string, string>} key `<media> | <selector> | <name>` to value
 */
export function customProperties(css) {
	const out = new Map();
	postcss.parse(css).walkDecls((decl) => {
		if (!decl.prop.startsWith('--')) return;
		const rule = /** @type {import('postcss').Rule} */ (decl.parent);
		const media = [];
		for (let node = rule.parent; node && node.type !== 'root'; node = node.parent) {
			if (node.type === 'atrule') media.unshift(`@${node.name} ${node.params}`);
		}
		const selector = rule.selectors.map((s) => s.trim()).join(', ');
		out.set(
			`${media.join(' ')} | ${selector} | ${decl.prop}`,
			decl.value.replace(/\s+/g, ' ').trim()
		);
	});
	return out;
}
