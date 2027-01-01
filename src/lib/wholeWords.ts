/** Keeps a hyphenated word ("benar-benar", "kehati-hatian") on one line, with an invisible word joiner. */
export const wholeWords = (text: string) => text.replace(/(\p{L})-(?=\p{L})/gu, '$1-\u2060');
