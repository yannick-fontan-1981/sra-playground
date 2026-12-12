import { colorName } from './contact-discoveries.ts';

/** In a mixing diagram, neighbouring source and product colors must be distinguishable.
 * Preserve the ordinary color vocabulary for neutral samples and saturated primaries. */
export function channelPigmentName(ink: number, palette: readonly string[]): string {
  const general = colorName(ink, palette);
  const sample = palette[ink];
  if (!sample || !/^#[0-9a-f]{6}$/i.test(sample)) return general;
  const r = parseInt(sample.slice(1, 3), 16);
  const g = parseInt(sample.slice(3, 5), 16);
  const b = parseInt(sample.slice(5, 7), 16);
  // Require a clearly dominant channel. A slight tint is common in the neutral outlines.
  if (general.includes('gray') && g > 160 && g - Math.max(r, b) >= 32) return 'light green';
  if (general === 'cyan' && b > 180 && b - g >= 32 && g > r) return 'light blue';
  return general;
}
