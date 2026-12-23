/** The keys on the 3D keyboard. Row order is the stack group order. */
export type KeyTone = "light" | "mid" | "dark" | "hot";

export type KeyDefinition = {
  readonly label: string;
  /** Width in key units. Each row adds up to KEYBOARD_WIDTH. */
  readonly width: number;
  readonly tone: KeyTone;
};

export const KEYBOARD_WIDTH = 6.5;

/** This key leads to the contact section, so it never lights up with its row. */
export const CONTACT_KEY = "Let's talk";

export const keyRows: readonly (readonly KeyDefinition[])[] = [
  [
    { label: "Next.js", width: 1.45, tone: "light" },
    { label: "React", width: 1.2, tone: "light" },
    { label: "TypeScript", width: 1.5, tone: "light" },
    { label: "Tailwind", width: 1.25, tone: "mid" },
    { label: "Zustand", width: 1.1, tone: "dark" },
  ],
  [
    { label: "Node.js", width: 1.25, tone: "light" },
    { label: "Express", width: 1.2, tone: "light" },
    { label: "MongoDB", width: 1.5, tone: "dark" },
    { label: "MySQL", width: 1.1, tone: "light" },
    { label: "Socket.io", width: 1.45, tone: "mid" },
  ],
  [
    { label: "Voice agents", width: 2, tone: "hot" },
    { label: "Speech to text", width: 2.1, tone: "dark" },
    { label: "LLMs", width: 1, tone: "light" },
    { label: "Webhooks", width: 1.4, tone: "light" },
  ],
  [
    { label: "WordPress", width: 1.65, tone: "dark" },
    { label: "Elementor", width: 1.55, tone: "light" },
    { label: "Responsive", width: 1.55, tone: "light" },
    { label: CONTACT_KEY, width: 1.75, tone: "hot" },
  ],
];
