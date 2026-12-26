import { describe, expect, it } from "vitest";
import { decodeHtmlEntities, encodeHtmlEntities } from "./html-entities";

describe("HTML entity encoding", () => {
  it("encodes the five basic special characters", () => {
    expect(encodeHtmlEntities(`<a href="x">Tom & Jerry's</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;",
    );
  });

  it("keeps accented and emoji characters in basic mode", () => {
    expect(encodeHtmlEntities("café 🚀 <ok>", "basic")).toBe("café 🚀 &lt;ok&gt;");
  });

  it("uses named entities in named mode and numeric references for the rest", () => {
    expect(encodeHtmlEntities("© 2026 — café 🚀 & <ok>", "named")).toBe(
      "&copy; 2026 &mdash; caf&eacute; &#128640; &amp; &lt;ok&gt;",
    );
    expect(encodeHtmlEntities("100° ± 5 × 2", "named")).toBe("100&deg; &plusmn; 5 &times; 2");
  });

  it("uses decimal numeric references in numeric mode", () => {
    expect(encodeHtmlEntities(`<p class="x">café 🚀</p>`, "numeric")).toBe(
      "&#60;p class=&#34;x&#34;&#62;caf&#233; &#128640;&#60;/p&#62;",
    );
  });

  it("leaves printable ASCII untouched outside the basic special characters", () => {
    expect(encodeHtmlEntities("abc XYZ 123 !? ()", "numeric")).toBe("abc XYZ 123 !? ()");
  });
});

describe("HTML entity decoding", () => {
  it("decodes named entities and basic entities", () => {
    expect(decodeHtmlEntities("&lt;p&gt;Tom &amp; Jerry&#39;s&lt;/p&gt;")).toBe(
      "<p>Tom & Jerry's</p>",
    );
    expect(decodeHtmlEntities("&copy; &mdash; caf&eacute; &nbsp;&euro;")).toBe(
      "© — café \u00a0€",
    );
    expect(decodeHtmlEntities("&quot;hello&quot; &apos;world&apos;")).toBe(`"hello" 'world'`);
  });

  it("decodes decimal and hexadecimal numeric references", () => {
    expect(decodeHtmlEntities("&#60;div&#62; &#x1F680; &#X41;")).toBe("<div> 🚀 A");
    expect(decodeHtmlEntities("&#233;&#xE9;")).toBe("éé");
  });

  it("decodes only once and leaves unknown or unterminated entities alone", () => {
    expect(decodeHtmlEntities("&amp;lt;")).toBe("&lt;");
    expect(decodeHtmlEntities("&bogus; &amp &copy")).toBe("&bogus; &amp &copy");
    expect(decodeHtmlEntities("No entities here.")).toBe("No entities here.");
  });

  it("replaces invalid numeric references with the replacement character", () => {
    expect(decodeHtmlEntities("&#0; &#xD800; &#x110000; &#999999999999;")).toBe(
      "\uFFFD \uFFFD \uFFFD \uFFFD",
    );
  });

  it("round-trips text through encode and decode in every mode", () => {
    const text = `Hello <world> & "friends" — café 🚀 ©`;
    for (const mode of ["basic", "named", "numeric"] as const) {
      expect(decodeHtmlEntities(encodeHtmlEntities(text, mode))).toBe(text);
    }
  });
});
