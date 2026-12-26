export interface PermissionBreakdown {
  octal: string;
  symbolic: string;
  special: {
    setuid: boolean;
    setgid: boolean;
    sticky: boolean;
  };
  owner: string;
  group: string;
  other: string;
  command: string;
}

export class PermissionToolError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PermissionToolError";
  }
}

export const PERMISSION_PRESETS = [
  { octal: "644", label: "644 · files" },
  { octal: "755", label: "755 · scripts and folders" },
  { octal: "600", label: "600 · private files" },
  { octal: "700", label: "700 · private folders" },
  { octal: "775", label: "775 · group shared" },
  { octal: "777", label: "777 · open to everyone" },
  { octal: "4755", label: "4755 · setuid" },
  { octal: "1777", label: "1777 · sticky shared folder" },
] as const;

function triplet(bits: number, special: "none" | "setuid" | "setgid" | "sticky"): string {
  const read = bits & 4 ? "r" : "-";
  const write = bits & 2 ? "w" : "-";
  const execute = bits & 1 ? 1 : 0;

  if (special === "setuid" || special === "setgid") {
    return `${read}${write}${execute ? "s" : "S"}`;
  }
  if (special === "sticky") {
    return `${read}${write}${execute ? "t" : "T"}`;
  }
  return `${read}${write}${execute ? "x" : "-"}`;
}

export function octalToPermissions(input: string): PermissionBreakdown {
  const value = input.trim().replace(/^0o/i, "");
  if (value === "") {
    throw new PermissionToolError(
      "Enter octal permissions such as 755, or symbolic permissions such as rwxr-xr-x.",
    );
  }
  if (!/^\d+$/.test(value)) {
    throw new PermissionToolError(
      "Octal permissions use only digits 0 to 7, such as 755 or 0644.",
    );
  }
  if (value.length < 3 || value.length > 4) {
    throw new PermissionToolError(
      "Octal permissions must have three digits (755) or four digits with special bits (4755).",
    );
  }
  if (!/^[0-7]+$/.test(value)) {
    throw new PermissionToolError("Octal permissions use only digits 0 to 7.");
  }

  const padded = value.padStart(4, "0");
  const specialDigit = Number(padded[0]);
  const setuid = Boolean(specialDigit & 4);
  const setgid = Boolean(specialDigit & 2);
  const sticky = Boolean(specialDigit & 1);
  const ownerBits = Number(padded[1]);
  const groupBits = Number(padded[2]);
  const otherBits = Number(padded[3]);

  const owner = triplet(ownerBits, setuid ? "setuid" : "none");
  const group = triplet(groupBits, setgid ? "setgid" : "none");
  const other = triplet(otherBits, sticky ? "sticky" : "none");
  const symbolic = `${owner}${group}${other}`;
  const octal = `${specialDigit === 0 ? "" : specialDigit}${ownerBits}${groupBits}${otherBits}`;

  return {
    octal,
    symbolic,
    special: { setuid, setgid, sticky },
    owner,
    group,
    other,
    command: `chmod ${octal} path`,
  };
}

export function symbolicToPermissions(input: string): PermissionBreakdown {
  let value = input.trim();
  if (value === "") {
    throw new PermissionToolError(
      "Enter octal permissions such as 755, or symbolic permissions such as rwxr-xr-x.",
    );
  }

  if (value.length === 10 && /^[dlbcps-]$/.test(value[0])) {
    value = value.slice(1);
  }

  if (value.length !== 9) {
    throw new PermissionToolError(
      "Symbolic permissions must have 9 characters, such as rwxr-xr-x or rwsr-xr-x.",
    );
  }

  const parseTriplet = (
    part: string,
    role: "owner" | "group" | "other",
  ): { bits: number; special: "none" | "setuid" | "setgid" | "sticky" } => {
    const [readChar, writeChar, execChar] = part.split("");
    if ((readChar !== "r" && readChar !== "-") || (writeChar !== "w" && writeChar !== "-")) {
      throw new PermissionToolError(
        `Each group must start with r or - for read and w or - for write. Check the ${role} permissions.`,
      );
    }

    let execute = false;
    let special: "none" | "setuid" | "setgid" | "sticky" = "none";

    if (execChar === "x") {
      execute = true;
    } else if (execChar === "-") {
      execute = false;
    } else if (role === "other" && (execChar === "t" || execChar === "T")) {
      special = "sticky";
      execute = execChar === "t";
    } else if (role !== "other" && (execChar === "s" || execChar === "S")) {
      special = role === "owner" ? "setuid" : "setgid";
      execute = execChar === "s";
    } else {
      throw new PermissionToolError(
        `${execChar} is not valid in the ${role} position. Use x or -, or s and t in the right place.`,
      );
    }

    const bits = (readChar === "r" ? 4 : 0) + (writeChar === "w" ? 2 : 0) + (execute ? 1 : 0);
    return { bits, special };
  };

  const ownerPart = parseTriplet(value.slice(0, 3), "owner");
  const groupPart = parseTriplet(value.slice(3, 6), "group");
  const otherPart = parseTriplet(value.slice(6, 9), "other");

  const specialDigit =
    (ownerPart.special === "setuid" ? 4 : 0) +
    (groupPart.special === "setgid" ? 2 : 0) +
    (otherPart.special === "sticky" ? 1 : 0);
  const octal = `${specialDigit === 0 ? "" : specialDigit}${ownerPart.bits}${groupPart.bits}${otherPart.bits}`;

  return octalToPermissions(octal);
}

export function convertPermissions(input: string): PermissionBreakdown {
  if (typeof input !== "string" || input.trim() === "") {
    throw new PermissionToolError(
      "Enter octal permissions such as 755, or symbolic permissions such as rwxr-xr-x.",
    );
  }
  const value = input.trim();
  return /^\d+$/.test(value) ? octalToPermissions(value) : symbolicToPermissions(value);
}
