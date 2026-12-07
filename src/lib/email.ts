// The address never appears in the HTML or the RSC payload as text: the server sends it reversed
// with "@" swapped out, and EmailChip rebuilds it only when the visitor asks for it.
// shortcut: stops plain regex harvesters, not a scraper that runs JS; use a contact form if spam grows.
export const scramble = (email: string) =>
  [...email.replace("@", "|")].reverse().join("");
export const unscramble = (code: string) =>
  [...code].reverse().join("").replace("|", "@");
