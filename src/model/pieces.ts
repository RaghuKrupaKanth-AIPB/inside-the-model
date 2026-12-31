export interface Piece {
  id: number;
  /** The text this token stands for, or the whole character it is part of. */
  text: string;
  /** Set when several tokens together make up one character. */
  part?: { index: number; of: number };
}

const BROKEN = '\uFFFD';

/**
 * Some tokens hold only part of a character (common for emoji, Hindi, Telugu).
 * On its own such a token cannot be shown, so we group neighbours until they
 * spell something readable and mark each one "part 1 of 3".
 */
export function toPieces(ids: number[], decode: (ids: number[]) => string): Piece[] {
  const pieces: Piece[] = [];
  let start = 0;
  while (start < ids.length) {
    let end = start + 1;
    let text = decode(ids.slice(start, end));
    // A character is at most 4 bytes, so a short look ahead is enough.
    while (text.includes(BROKEN) && end < ids.length && end - start < 6) {
      end += 1;
      text = decode(ids.slice(start, end));
    }
    if (text.includes(BROKEN)) {
      pieces.push({ id: ids[start], text: decode([ids[start]]) });
      start += 1;
      continue;
    }
    const size = end - start;
    for (let i = 0; i < size; i++) {
      pieces.push({
        id: ids[start + i],
        text,
        ...(size > 1 ? { part: { index: i + 1, of: size } } : {}),
      });
    }
    start = end;
  }
  return pieces;
}

/** Makes spaces and line breaks visible on screen. */
export function visible(text: string): string {
  return text.replace(/ /g, '·').replace(/\n/g, '↵').replace(/\t/g, '⇥');
}

/** The same, in words, for screen readers. */
export function spoken(text: string): string {
  if (/^ +$/.test(text)) return 'space';
  if (/^\n+$/.test(text)) return 'new line';
  return text.startsWith(' ') ? `space, ${text.slice(1)}` : text;
}
