export type TextCaseStyle =
  | "camel"
  | "pascal"
  | "snake"
  | "kebab"
  | "constant"
  | "title"
  | "sentence"
  | "lower"
  | "upper";

export interface TextCaseOption {
  id: TextCaseStyle;
  label: string;
  hint: string;
}

export const TEXT_CASE_OPTIONS: TextCaseOption[] = [
  { id: "camel", label: "camelCase", hint: "helloWorld" },
  { id: "pascal", label: "PascalCase", hint: "HelloWorld" },
  { id: "snake", label: "snake_case", hint: "hello_world" },
  { id: "kebab", label: "kebab-case", hint: "hello-world" },
  { id: "constant", label: "CONSTANT_CASE", hint: "HELLO_WORLD" },
  { id: "title", label: "Title Case", hint: "Hello World" },
  { id: "sentence", label: "Sentence case", hint: "Hello world" },
  { id: "lower", label: "lower case", hint: "hello world" },
  { id: "upper", label: "UPPER CASE", hint: "HELLO WORLD" },
];

function capitalize(word: string): string {
  if (!word) return "";
  const characters = Array.from(word);
  const first = characters[0];
  return `${first.toUpperCase()}${characters.slice(1).join("").toLowerCase()}`;
}

function splitWords(input: string): string[] {
  if (typeof input !== "string" || input.length === 0) return [];

  const withBoundaries = input
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, "$1 $2");

  return withBoundaries.match(/[\p{L}\p{N}]+/gu) ?? [];
}

export function convertCase(input: string, style: TextCaseStyle): string {
  if (typeof input !== "string" || input.trim() === "") return "";

  if (style === "lower") return input.trim().toLowerCase();
  if (style === "upper") return input.trim().toUpperCase();

  const words = splitWords(input);
  if (words.length === 0) return "";

  const lowerWords = words.map((word) => word.toLowerCase());

  switch (style) {
    case "camel":
      return lowerWords
        .map((word, index) => (index === 0 ? word : capitalize(word)))
        .join("");
    case "pascal":
      return lowerWords.map((word) => capitalize(word)).join("");
    case "snake":
      return lowerWords.join("_");
    case "kebab":
      return lowerWords.join("-");
    case "constant":
      return words.map((word) => word.toUpperCase()).join("_");
    case "title":
      return lowerWords.map((word) => capitalize(word)).join(" ");
    case "sentence":
      return [capitalize(lowerWords[0]), ...lowerWords.slice(1)].join(" ");
    default:
      return "";
  }
}

export function convertAllCases(
  input: string,
): Array<{ id: TextCaseStyle; label: string; value: string }> {
  return TEXT_CASE_OPTIONS.map((option) => ({
    id: option.id,
    label: option.label,
    value: convertCase(input, option.id),
  }));
}
