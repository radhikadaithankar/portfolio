/** A space that a line cannot break at. Spelt out, because the character is invisible. */
const noBreak = String.fromCharCode(0xa0);

/**
 * Keeps "&", "A" and "I" with the word after them, so a heading never ends a
 * line on one. For display only: the data keeps plain spaces.
 */
export const tidy = (text: string) =>
  text.replace(/\b(A|I|a) (?=\S)| & /g, (match, word) =>
    word ? word + noBreak : " &" + noBreak,
  );
