/**
 * MitchellsCAB design tokens (B1 lock).
 * Source of truth: docs/operating-system/03-DESIGN-SYSTEM.md
 * Do not invent new brand colours without Brand Bible amendment.
 */

export const tokens = {
  ink: "#111111",
  paper: "#FFFFFF",
  silver: "#F5F5F7",
  mustard: "#FFC72C",
  /** Maps, live location, focus rings only — never primary CTAs */
  mapBlue: "#2D9CFF",
  border: "#E8E8ED",
  textSecondary: "#6E6E73",
  danger: "#EF4444",
  success: "#16A34A",
} as const;

export const mapColors = {
  canvas: "#111827",
  grid: "#1f2937",
  route: tokens.mustard,
  live: tokens.mapBlue,
  destination: tokens.ink,
  destinationDot: tokens.mustard,
} as const;
