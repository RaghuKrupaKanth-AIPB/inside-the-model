export const MIN_WIDTH = 1024;

export interface ScreenInfo {
  innerWidth: number;
  outerWidth: number;
  /** True when the main pointer is a finger and nothing can hover: phones and tablets. */
  touchOnly: boolean;
}

/**
 * Decides whether to show the app or the "works on a laptop" screen.
 * We take the larger of the two widths so that someone who zooms in to
 * read more easily on a laptop is not locked out.
 */
export function isLaptop({ innerWidth, outerWidth, touchOnly }: ScreenInfo): boolean {
  if (touchOnly) return false;
  return Math.max(innerWidth, outerWidth) >= MIN_WIDTH;
}
