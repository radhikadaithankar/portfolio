/** A space that a line cannot break at. Spelt out, because the character is invisible. */
export const noBreak = String.fromCharCode(0xa0);

/** After a hyphen, it stops a line breaking there. Also invisible. */
const joiner = String.fromCharCode(0x2060);

/**
 * Keeps "&", "A", "I" and "AI" with the word after them, so a line never ends
 * on one. Keeps a "·" with the word before it, so no line starts with one,
 * and keeps both sides of a "×", as in "28 × 28". For display only: the data
 * keeps plain spaces.
 */
export const tidy = (text: string) =>
  text
    .replace(/\b(AI|A|I|a) (?=\S)| & /g, (match, word) =>
      word ? word + noBreak : " &" + noBreak,
    )
    .replace(/ · /g, noBreak + "· ")
    .replace(/ × /g, noBreak + "×" + noBreak);

/**
 * For running text: `tidy`, and a short compound such as "100-metre" or
 * "parent–teacher" stays on one line. A long one may still break, so a narrow
 * column never overflows. Headings use `tidy` alone, because their words are
 * too large to keep whole.
 */
export const prose = (text: string) =>
  tidy(text).replace(/\S+/g, (word) =>
    word.length <= 26 ? word.replace(/(\w[-–])(?=\w)/g, "$1" + joiner) : word,
  );

/**
 * For large running text. Only "I" stays with the word after it: at this size,
 * keeping every "a" with its noun would leave short lines.
 */
export const lead = (text: string) =>
  text.replace(/\bI (?=\S)/g, "I" + noBreak);
