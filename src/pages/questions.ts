export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** Which of "fewer / same / more" is true. */
export const tokenOptions = (tokens: number, words: number) =>
  tokens < words ? 0 : tokens === words ? 1 : 2;

export interface Chain {
  /** The chain in order, with null at the gap. */
  links: (string | null)[];
  options: string[];
  answer: number;
}

/** Removes one stage from the chain and mixes the right title in with wrong ideas. */
export function buildChain(titles: string[], distractors: string[], random: () => number): Chain {
  const gap = Math.floor(random() * titles.length);
  const options = [...distractors];
  const answer = Math.floor(random() * (options.length + 1));
  options.splice(answer, 0, titles[gap]);
  return { links: titles.map((title, i) => (i === gap ? null : title)), options, answer };
}
