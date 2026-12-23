import { describe, expect, it } from "vitest";
import { sameDocumentHashTarget, type LinkClick } from "./sameDocumentHash";

const HOME = "https://asifzulfiqar.xyz/";

function click(overrides: Partial<LinkClick> = {}): LinkClick {
  return {
    href: "https://asifzulfiqar.xyz/#work",
    target: "",
    download: false,
    button: 0,
    modified: false,
    defaultPrevented: false,
    ...overrides,
  };
}

describe("sameDocumentHashTarget", () => {
  it("returns the id for a plain click on a same-page hash link", () => {
    expect(sameDocumentHashTarget(click(), HOME)).toBe("work");
    expect(sameDocumentHashTarget(click(), `${HOME}#services`)).toBe("work");
    expect(sameDocumentHashTarget(click({ target: "_self" }), HOME)).toBe(
      "work",
    );
  });

  it("decodes the id", () => {
    expect(
      sameDocumentHashTarget(
        click({ href: "https://asifzulfiqar.xyz/#caf%C3%A9" }),
        HOME,
      ),
    ).toBe("café");
  });

  it("leaves modified, non-primary and already handled clicks alone", () => {
    expect(sameDocumentHashTarget(click({ modified: true }), HOME)).toBeNull();
    expect(sameDocumentHashTarget(click({ button: 1 }), HOME)).toBeNull();
    expect(
      sameDocumentHashTarget(click({ defaultPrevented: true }), HOME),
    ).toBeNull();
  });

  it("leaves new-tab links and downloads alone", () => {
    expect(
      sameDocumentHashTarget(click({ target: "_blank" }), HOME),
    ).toBeNull();
    expect(sameDocumentHashTarget(click({ download: true }), HOME)).toBeNull();
  });

  it("leaves links to other pages, queries and origins alone", () => {
    const page = "https://asifzulfiqar.xyz/work/arnio";
    expect(sameDocumentHashTarget(click(), page)).toBeNull();
    expect(sameDocumentHashTarget(click(), `${HOME}?ref=x`)).toBeNull();
    expect(
      sameDocumentHashTarget(
        click({ href: "https://example.com/#work" }),
        HOME,
      ),
    ).toBeNull();
  });

  it("ignores links without a usable hash", () => {
    expect(
      sameDocumentHashTarget(
        click({ href: "https://asifzulfiqar.xyz/" }),
        HOME,
      ),
    ).toBeNull();
    expect(
      sameDocumentHashTarget(
        click({ href: "https://asifzulfiqar.xyz/#" }),
        HOME,
      ),
    ).toBeNull();
    expect(
      sameDocumentHashTarget(click({ href: "mailto:hello@x.y" }), HOME),
    ).toBeNull();
    expect(
      sameDocumentHashTarget(
        click({ href: "https://asifzulfiqar.xyz/#%E0%A4%A" }),
        HOME,
      ),
    ).toBeNull();
  });
});
