/** What a click on a link looked like, read from the event and the anchor. */
export type LinkClick = {
  /** The anchor's resolved, absolute `href`. */
  readonly href: string;
  /** The anchor's `target` attribute ("" when absent). */
  readonly target: string;
  readonly download: boolean;
  readonly button: number;
  /** Any of Ctrl, Cmd, Shift or Alt held. */
  readonly modified: boolean;
  readonly defaultPrevented: boolean;
};

/**
 * The element id a click jumps to when it is a plain, same-document hash
 * link, such as `/#work` clicked on `/`. Returns `null` for every click the
 * browser or the router should handle: modified or non-primary clicks, new
 * tabs, downloads, other pages and links without a hash.
 */
export function sameDocumentHashTarget(
  click: LinkClick,
  currentHref: string,
): string | null {
  if (
    click.defaultPrevented ||
    click.button !== 0 ||
    click.modified ||
    click.download ||
    (click.target !== "" && click.target !== "_self")
  ) {
    return null;
  }

  let link: URL;
  let current: URL;
  try {
    link = new URL(click.href);
    current = new URL(currentHref);
  } catch {
    return null;
  }

  if (
    link.origin !== current.origin ||
    link.pathname !== current.pathname ||
    link.search !== current.search ||
    link.hash.length < 2
  ) {
    return null;
  }

  try {
    return decodeURIComponent(link.hash.slice(1));
  } catch {
    return null;
  }
}
