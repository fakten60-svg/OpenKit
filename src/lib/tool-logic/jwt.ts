import { decodeBase64 } from "./base64";

export type JwtClaimName = "exp" | "nbf" | "iat";
export type JwtClaimStatus = "valid" | "expired" | "not-yet-valid" | "issued";

export interface JwtClaimInfo {
  name: JwtClaimName;
  label: string;
  value: number;
  iso: string;
  status: JwtClaimStatus;
  statusLabel: string;
}

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  headerJson: string;
  payloadJson: string;
  signature: string;
  hasSignature: boolean;
  algorithm: string | null;
  claims: JwtClaimInfo[];
}

export class JwtError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "JwtError";
  }
}

const SEGMENT_PATTERN = /^[A-Za-z0-9_-]+={0,2}$/;
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;

function decodeSegment(segment: string, label: "header" | "payload"): string {
  if (!SEGMENT_PATTERN.test(segment)) {
    throw new JwtError(`The token ${label} is not valid Base64URL.`);
  }

  try {
    return decodeBase64(segment, true);
  } catch {
    throw new JwtError(`The token ${label} is not valid Base64URL.`);
  }
}

function parseJsonObject(segment: string, label: "header" | "payload"): Record<string, unknown> {
  const decoded = decodeSegment(segment, label);
  let parsed: unknown;

  try {
    parsed = JSON.parse(decoded);
  } catch {
    throw new JwtError(`The token ${label} is not valid JSON.`);
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new JwtError(`The token ${label} must be a JSON object.`);
  }

  return parsed as Record<string, unknown>;
}

const CLAIM_LABELS: Record<JwtClaimName, string> = {
  exp: "Expires at",
  nbf: "Not valid before",
  iat: "Issued at",
};

function toIsoString(seconds: number): string {
  const milliseconds = seconds * 1000;
  if (!Number.isFinite(milliseconds) || Math.abs(milliseconds) > 8_640_000_000_000_000) {
    return "Out of range";
  }
  return new Date(milliseconds).toISOString();
}

export function getJwtClaims(
  payload: Record<string, unknown>,
  nowMs: number = Date.now(),
): JwtClaimInfo[] {
  const nowSeconds = Math.floor(nowMs / 1000);
  const claims: JwtClaimInfo[] = [];

  for (const name of ["exp", "nbf", "iat"] as JwtClaimName[]) {
    const value = payload[name];
    if (typeof value !== "number" || !Number.isFinite(value)) continue;

    let status: JwtClaimStatus = "issued";
    let statusLabel = "Issued";

    if (name === "exp") {
      status = nowSeconds >= value ? "expired" : "valid";
      statusLabel = status === "expired" ? "Expired" : "Valid";
    } else if (name === "nbf") {
      status = nowSeconds < value ? "not-yet-valid" : "valid";
      statusLabel = status === "not-yet-valid" ? "Not yet valid" : "Valid";
    }

    claims.push({
      name,
      label: CLAIM_LABELS[name],
      value,
      iso: toIsoString(value),
      status,
      statusLabel,
    });
  }

  return claims;
}

export function decodeJwt(token: string, nowMs: number = Date.now()): DecodedJwt {
  if (typeof token !== "string" || token.trim() === "") {
    throw new JwtError("Paste a JSON Web Token to decode.");
  }

  const cleaned = token.trim().replace(/^Bearer\s+/i, "").trim();
  const parts = cleaned.split(".");

  if (parts.length !== 3) {
    throw new JwtError(
      `A JWT must have three parts separated by dots. This token has ${parts.length} part${parts.length === 1 ? "" : "s"}.`,
    );
  }

  const [headerPart, payloadPart, signaturePart] = parts;

  if (!headerPart) throw new JwtError("The token header is missing.");
  if (!payloadPart) throw new JwtError("The token payload is missing.");

  const header = parseJsonObject(headerPart, "header");
  const payload = parseJsonObject(payloadPart, "payload");

  if (signaturePart && !BASE64URL_PATTERN.test(signaturePart.replace(/=+$/, ""))) {
    throw new JwtError("The token signature is not valid Base64URL.");
  }

  return {
    header,
    payload,
    headerJson: JSON.stringify(header, null, 2),
    payloadJson: JSON.stringify(payload, null, 2),
    signature: signaturePart,
    hasSignature: signaturePart.length > 0,
    algorithm: typeof header.alg === "string" ? header.alg : null,
    claims: getJwtClaims(payload, nowMs),
  };
}
