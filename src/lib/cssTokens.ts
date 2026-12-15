/**
 * Minimal parser for flat CSS custom-property blocks, used to read
 * `src/styles/tokens.css` in tests. It handles one level of at-rule nesting
 * (a rule inside `@media`) and ignores comments. Not a general CSS parser.
 */
export type TokenMap = Readonly<Record<string, string>>;

/** Maps each innermost rule's selector to the custom properties it declares. */
export function parseCustomPropertyBlocks(css: string): Map<string, TokenMap> {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const blocks = new Map<string, TokenMap>();
  const rulePattern = /([^{}]+)\{([^{}]*)\}/g;

  for (const match of source.matchAll(rulePattern)) {
    const selector = (match[1] ?? "").trim();
    const body = match[2] ?? "";
    const tokens: Record<string, string> = {};
    for (const declaration of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
      const name = declaration[1];
      const value = declaration[2];
      if (name !== undefined && value !== undefined)
        tokens[name] = value.trim();
    }
    blocks.set(selector, tokens);
  }
  return blocks;
}

/** The selectors `tokens.css` uses for each theme. */
export const THEME_SELECTORS = {
  light: ":root",
  darkSystem: ':root:not([data-theme="light"])',
  darkChosen: ':root[data-theme="dark"]',
} as const;
