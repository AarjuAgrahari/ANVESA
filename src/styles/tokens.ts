/**
 * ANVESA Design Tokens — Midnight Cosmos + Aurora
 *
 * Centralized design tokens used across CSS variables, Tailwind utilities,
 * and interactive components.
 */

export const colors = {
  background: {
    main: "#0B1020",
    secondary: "#111A2E",
    card: "#17243A",
    elevated: "#1C2B45",
  },
  accent: {
    primary: "#55D6BE", // Turquoise — primary interactive accent
    secondary: "#A78BFA", // Lavender — secondary emphasis
    highlight: "#70BFFF", // Sky highlight — informational focus
    premium: "#E8C98A", // Warm gold — used very sparingly for featured highlights
  },
  text: {
    primary: "#F3F5FA",
    secondary: "#A5B1C5",
    muted: "#7B89A3",
  },
  border: {
    subtle: "#28364D",
    strong: "#384A69",
  },
} as const;

export const typography = {
  headingFont: "var(--font-space-grotesk)",
  bodyFont: "var(--font-inter)",
} as const;

export const motionTokens = {
  easeOutExpo: [0.16, 1, 0.3, 1] as const,
  durations: {
    fast: 0.18,
    base: 0.28,
    slow: 0.45,
  },
} as const;
