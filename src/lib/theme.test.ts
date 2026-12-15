import { describe, expect, it } from "vitest";
import {
  THEME_INIT_SCRIPT,
  THEME_STORAGE_KEY,
  oppositeTheme,
  parseTheme,
  resolveTheme,
} from "./theme";

describe("theme", () => {
  it("accepts only light and dark", () => {
    expect(parseTheme("light")).toBe("light");
    expect(parseTheme("dark")).toBe("dark");
    expect(parseTheme("system")).toBeNull();
    expect(parseTheme(null)).toBeNull();
  });

  it("lets an explicit choice win over the OS preference", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme(null, false)).toBe("light");
  });

  it("flips", () => {
    expect(oppositeTheme("light")).toBe("dark");
    expect(oppositeTheme("dark")).toBe("light");
  });

  describe("head script", () => {
    function run(stored: string | null, throws = false): string | null {
      let applied: string | null = null;
      const localStorage = {
        getItem: (key: string) => {
          if (throws) throw new Error("blocked");
          return key === THEME_STORAGE_KEY ? stored : null;
        },
      };
      const document = {
        documentElement: {
          setAttribute: (_name: string, value: string) => {
            applied = value;
          },
        },
      };
      new Function("localStorage", "document", THEME_INIT_SCRIPT)(
        localStorage,
        document,
      );
      return applied;
    }

    it("applies a stored valid theme", () => {
      expect(run("dark")).toBe("dark");
      expect(run("light")).toBe("light");
    });

    it("ignores missing or invalid values and blocked storage", () => {
      expect(run(null)).toBeNull();
      expect(run("purple")).toBeNull();
      expect(run("dark", true)).toBeNull();
    });
  });
});
