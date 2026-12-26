const namedEntities: Record<string, string> = {
  amp: "&",
  apos: "'",
  gt: ">",
  lt: "<",
  nbsp: " ",
  quot: '"',
};

export function cleanAiText(value: string): string {
  return value
    .replace(
      /&(#x[\da-f]+|#\d+|amp|apos|gt|lt|nbsp|quot);/gi,
      (entity, code) => {
        if (code[0] !== "#") return namedEntities[code.toLowerCase()] ?? entity;

        const isHex = code[1]?.toLowerCase() === "x";
        const number = Number.parseInt(
          code.slice(isHex ? 2 : 1),
          isHex ? 16 : 10
        );
        return Number.isFinite(number) && number <= 0x10ffff
          ? String.fromCodePoint(number)
          : entity;
      }
    )
    .replace(/\\([*_#])/g, "$1")
    .replace(/(\*\*|__)(.*?)\1(?=\S)/g, "$2 ")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/^\s*#{1,6}\s*/gm, "")
    .replace(/^\s*\\?(?:-{2,}>+|>{2,})\s*/gm, "")
    .trim();
}
