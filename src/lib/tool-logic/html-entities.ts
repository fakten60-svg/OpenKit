export type HtmlEntityEncodeMode = "basic" | "named" | "numeric";

export const HTML_ENTITY_ENCODE_MODES: Array<{ id: HtmlEntityEncodeMode; label: string; title: string }> = [
  { id: "basic", label: "Basic", title: "Encode only & < > \" and '" },
  { id: "named", label: "Named", title: "Use named entities where available, numeric for the rest" },
  { id: "numeric", label: "Numeric", title: "Use decimal numeric references for all special characters" },
];

const BASIC_ENCODE: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

// A curated set of common HTML named character references. Unknown names stay
// unchanged when decoding, so input is never guessed or dropped.
const NAMED_ENTITIES: Array<[name: string, character: string]> = [
  ["amp", "&"],
  ["lt", "<"],
  ["gt", ">"],
  ["quot", '"'],
  ["apos", "'"],
  ["nbsp", "\u00a0"],
  ["copy", "©"],
  ["reg", "®"],
  ["trade", "™"],
  ["hellip", "…"],
  ["mdash", "—"],
  ["ndash", "–"],
  ["lsquo", "‘"],
  ["rsquo", "’"],
  ["ldquo", "“"],
  ["rdquo", "”"],
  ["sbquo", "‚"],
  ["bdquo", "„"],
  ["bull", "•"],
  ["middot", "·"],
  ["times", "×"],
  ["divide", "÷"],
  ["plusmn", "±"],
  ["deg", "°"],
  ["micro", "µ"],
  ["para", "¶"],
  ["sect", "§"],
  ["cent", "¢"],
  ["pound", "£"],
  ["yen", "¥"],
  ["euro", "€"],
  ["laquo", "«"],
  ["raquo", "»"],
  ["larr", "←"],
  ["rarr", "→"],
  ["uarr", "↑"],
  ["darr", "↓"],
  ["harr", "↔"],
  ["infin", "∞"],
  ["ne", "≠"],
  ["le", "≤"],
  ["ge", "≥"],
  ["asymp", "≈"],
  ["equiv", "≡"],
  ["minus", "−"],
  ["lowast", "∗"],
  ["radic", "√"],
  ["sum", "∑"],
  ["prod", "∏"],
  ["frac14", "¼"],
  ["frac12", "½"],
  ["frac34", "¾"],
  ["sup1", "¹"],
  ["sup2", "²"],
  ["sup3", "³"],
  ["acute", "´"],
  ["cedil", "¸"],
  ["uml", "¨"],
  ["iexcl", "¡"],
  ["iquest", "¿"],
  ["ordf", "ª"],
  ["ordm", "º"],
  ["not", "¬"],
  ["shy", "\u00ad"],
  ["macr", "¯"],
  ["brvbar", "¦"],
  ["szlig", "ß"],
  ["agrave", "à"],
  ["aacute", "á"],
  ["acirc", "â"],
  ["atilde", "ã"],
  ["auml", "ä"],
  ["aring", "å"],
  ["aelig", "æ"],
  ["ccedil", "ç"],
  ["egrave", "è"],
  ["eacute", "é"],
  ["ecirc", "ê"],
  ["euml", "ë"],
  ["igrave", "ì"],
  ["iacute", "í"],
  ["icirc", "î"],
  ["iuml", "ï"],
  ["ntilde", "ñ"],
  ["ograve", "ò"],
  ["oacute", "ó"],
  ["ocirc", "ô"],
  ["otilde", "õ"],
  ["ouml", "ö"],
  ["oslash", "ø"],
  ["ugrave", "ù"],
  ["uacute", "ú"],
  ["ucirc", "û"],
  ["uuml", "ü"],
  ["yacute", "ý"],
  ["yuml", "ÿ"],
  ["Agrave", "À"],
  ["Aacute", "Á"],
  ["Acirc", "Â"],
  ["Atilde", "Ã"],
  ["Auml", "Ä"],
  ["Aring", "Å"],
  ["AElig", "Æ"],
  ["Ccedil", "Ç"],
  ["Egrave", "È"],
  ["Eacute", "É"],
  ["Ecirc", "Ê"],
  ["Euml", "Ë"],
  ["Igrave", "Ì"],
  ["Iacute", "Í"],
  ["Icirc", "Î"],
  ["Iuml", "Ï"],
  ["Ntilde", "Ñ"],
  ["Ograve", "Ò"],
  ["Oacute", "Ó"],
  ["Ocirc", "Ô"],
  ["Otilde", "Õ"],
  ["Ouml", "Ö"],
  ["Oslash", "Ø"],
  ["Ugrave", "Ù"],
  ["Uacute", "Ú"],
  ["Ucirc", "Û"],
  ["Uuml", "Ü"],
  ["Yacute", "Ý"],
  ["alpha", "α"],
  ["beta", "β"],
  ["gamma", "γ"],
  ["delta", "δ"],
  ["epsilon", "ε"],
  ["theta", "θ"],
  ["lambda", "λ"],
  ["mu", "μ"],
  ["pi", "π"],
  ["rho", "ρ"],
  ["sigma", "σ"],
  ["tau", "τ"],
  ["phi", "φ"],
  ["chi", "χ"],
  ["psi", "ψ"],
  ["omega", "ω"],
  ["Alpha", "Α"],
  ["Beta", "Β"],
  ["Gamma", "Γ"],
  ["Delta", "Δ"],
  ["Theta", "Θ"],
  ["Lambda", "Λ"],
  ["Pi", "Π"],
  ["Sigma", "Σ"],
  ["Phi", "Φ"],
  ["Psi", "Ψ"],
  ["Omega", "Ω"],
  ["spades", "♠"],
  ["clubs", "♣"],
  ["hearts", "♥"],
  ["diams", "♦"],
];

const DECODE_NAMED = new Map<string, string>(NAMED_ENTITIES);
const ENCODE_NAMED = new Map<string, string>();
for (const [name, character] of NAMED_ENTITIES) {
  if (name === "amp" || name === "lt" || name === "gt" || name === "quot" || name === "apos") {
    continue;
  }
  if (!ENCODE_NAMED.has(character)) ENCODE_NAMED.set(character, name);
}

export function encodeHtmlEntities(input: string, mode: HtmlEntityEncodeMode = "basic"): string {
  let output = "";

  for (const character of input) {
    const basic = BASIC_ENCODE[character];
    const codePoint = character.codePointAt(0) ?? 0;

    if (mode === "basic") {
      output += basic ?? character;
      continue;
    }

    if (mode === "numeric") {
      output += basic || codePoint >= 0x80 ? `&#${codePoint};` : character;
      continue;
    }

    if (basic) {
      output += basic;
      continue;
    }

    const named = ENCODE_NAMED.get(character);
    if (named) {
      output += `&${named};`;
      continue;
    }

    output += codePoint >= 0x80 ? `&#${codePoint};` : character;
  }

  return output;
}

function decodeCodePoint(value: number): string {
  if (
    !Number.isInteger(value) ||
    value <= 0 ||
    value > 0x10ffff ||
    (value >= 0xd800 && value <= 0xdfff)
  ) {
    return "\uFFFD";
  }
  return String.fromCodePoint(value);
}

export function decodeHtmlEntities(input: string): string {
  return input.replace(
    /&(#[xX][0-9a-fA-F]+|#\d+|[A-Za-z][A-Za-z0-9]+);/g,
    (match, body: string) => {
      if (body.startsWith("#x") || body.startsWith("#X")) {
        return decodeCodePoint(Number.parseInt(body.slice(2), 16));
      }
      if (body.startsWith("#")) {
        return decodeCodePoint(Number.parseInt(body.slice(1), 10));
      }
      return DECODE_NAMED.get(body) ?? match;
    },
  );
}
