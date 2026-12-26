import { describe, expect, it } from "vitest";
import { encodeBase64 } from "./base64";
import { JwtError, decodeJwt, getJwtClaims } from "./jwt";

function segment(value: unknown): string {
  return encodeBase64(JSON.stringify(value), true);
}

function makeToken(
  header: Record<string, unknown>,
  payload: Record<string, unknown>,
  signature = "c2lnbmF0dXJl",
): string {
  return `${segment(header)}.${segment(payload)}.${signature}`;
}

const HEADER = { alg: "HS256", typ: "JWT" };
const PAYLOAD = {
  sub: "user_123",
  name: "Ada Lovelace",
  admin: true,
  iat: 1_700_000_000,
  nbf: 1_700_000_000,
  exp: 1_800_000_000,
};

describe("JWT decoder logic", () => {
  it("decodes the header, payload, and claims", () => {
    const decoded = decodeJwt(makeToken(HEADER, PAYLOAD), 1_750_000_000_000);

    expect(decoded.header).toEqual(HEADER);
    expect(decoded.payload).toEqual(PAYLOAD);
    expect(decoded.algorithm).toBe("HS256");
    expect(decoded.hasSignature).toBe(true);
    expect(decoded.headerJson).toBe(JSON.stringify(HEADER, null, 2));
    expect(decoded.payloadJson).toBe(JSON.stringify(PAYLOAD, null, 2));
    expect(decoded.claims.map((claim) => claim.name)).toEqual(["exp", "nbf", "iat"]);
    expect(decoded.claims[0]).toMatchObject({ status: "valid", statusLabel: "Valid" });
    expect(decoded.claims[1]).toMatchObject({ status: "valid", statusLabel: "Valid" });
    expect(decoded.claims[2]).toMatchObject({ status: "issued", statusLabel: "Issued" });
    expect(decoded.claims[0].iso).toBe("2027-01-15T08:00:00.000Z");
  });

  it("marks expired and not-yet-valid tokens", () => {
    const token = makeToken(HEADER, PAYLOAD);

    const expired = decodeJwt(token, 1_900_000_000_000);
    expect(expired.claims.find((claim) => claim.name === "exp")?.status).toBe("expired");
    expect(expired.claims.find((claim) => claim.name === "exp")?.statusLabel).toBe("Expired");

    const early = decodeJwt(token, 1_600_000_000_000);
    expect(early.claims.find((claim) => claim.name === "nbf")?.status).toBe("not-yet-valid");
    expect(early.claims.find((claim) => claim.name === "nbf")?.statusLabel).toBe("Not yet valid");
  });

  it("ignores non-numeric time claims", () => {
    const claims = getJwtClaims({ exp: "soon", nbf: null, iat: 100 }, 200_000);
    expect(claims).toHaveLength(1);
    expect(claims[0].name).toBe("iat");
  });

  it("decodes Unicode payloads", () => {
    const payload = { sub: "u1", name: "Zoë 🚀", note: "こんにちは" };
    const decoded = decodeJwt(makeToken(HEADER, payload));
    expect(decoded.payload).toEqual(payload);
  });

  it("accepts tokens with a Bearer prefix and an empty signature", () => {
    const token = `Bearer ${segment(HEADER)}.${segment({ sub: "abc" })}.`;
    const decoded = decodeJwt(token);
    expect(decoded.hasSignature).toBe(false);
    expect(decoded.signature).toBe("");
    expect(decoded.payload).toEqual({ sub: "abc" });
  });

  it("rejects malformed tokens", () => {
    expect(() => decodeJwt("")).toThrowError(JwtError);
    expect(() => decodeJwt("abc.def")).toThrowError(/three parts/i);
    expect(() => decodeJwt("a.b.c.d")).toThrowError(/three parts/i);
    expect(() => decodeJwt(".payload.sig")).toThrowError(/header is missing/i);
    expect(() => decodeJwt(`${segment(HEADER)}..sig`)).toThrowError(/payload is missing/i);
    expect(() => decodeJwt(`***.${segment(PAYLOAD)}.sig`)).toThrowError(/header is not valid Base64URL/i);
    expect(() => decodeJwt(`${segment(HEADER)}.***.sig`)).toThrowError(/payload is not valid Base64URL/i);
    expect(() => decodeJwt(`${segment(HEADER)}.${segment(PAYLOAD)}.bad!`)).toThrowError(
      /signature is not valid Base64URL/i,
    );
  });

  it("rejects segments that are not JSON objects", () => {
    const invalidJson = encodeBase64("not json", true);
    expect(() => decodeJwt(`${invalidJson}.${segment(PAYLOAD)}.sig`)).toThrowError(
      /header is not valid JSON/i,
    );
    expect(() => decodeJwt(`${segment(HEADER)}.${invalidJson}.sig`)).toThrowError(
      /payload is not valid JSON/i,
    );
    expect(() => decodeJwt(`${segment([1, 2])}.${segment(PAYLOAD)}.sig`)).toThrowError(
      /header must be a JSON object/i,
    );
    expect(() => decodeJwt(`${segment(HEADER)}.${segment(["x"])}.sig`)).toThrowError(
      /payload must be a JSON object/i,
    );
    expect(() => decodeJwt(`${segment(HEADER)}.${segment("text")}.sig`)).toThrowError(
      /payload must be a JSON object/i,
    );
  });
});
