/**
 * Every custom property a stylesheet declares, keyed by where it applies: the enclosing @media
 * queries and the rule's selector, then the property name. Values are trimmed and their
 * whitespace collapsed, so formatting differences do not count.
 * @param {string} css
 * @returns {Map<string, string>} key `<media> | <selector> | <name>` to value
 */
export function customProperties(css: string): Map<string, string>;
