import { describe, expect, it } from "vitest";
import {
  PermissionToolError,
  convertPermissions,
  octalToPermissions,
  symbolicToPermissions,
} from "./permissions";

describe("Unix permissions conversion", () => {
  it("converts common octal modes to symbolic permissions", () => {
    expect(octalToPermissions("755")).toEqual({
      octal: "755",
      symbolic: "rwxr-xr-x",
      special: { setuid: false, setgid: false, sticky: false },
      owner: "rwx",
      group: "r-x",
      other: "r-x",
      command: "chmod 755 path",
    });
    expect(octalToPermissions("644").symbolic).toBe("rw-r--r--");
    expect(octalToPermissions("600").symbolic).toBe("rw-------");
    expect(octalToPermissions("700").symbolic).toBe("rwx------");
    expect(octalToPermissions("777").symbolic).toBe("rwxrwxrwx");
    expect(octalToPermissions("000").symbolic).toBe("---------");
    expect(octalToPermissions("0644").octal).toBe("644");
    expect(octalToPermissions("0o755").symbolic).toBe("rwxr-xr-x");
  });

  it("handles setuid, setgid, and sticky bits", () => {
    expect(octalToPermissions("4755")).toMatchObject({
      octal: "4755",
      symbolic: "rwsr-xr-x",
      special: { setuid: true, setgid: false, sticky: false },
    });
    expect(octalToPermissions("2755")).toMatchObject({
      octal: "2755",
      symbolic: "rwxr-sr-x",
      special: { setuid: false, setgid: true, sticky: false },
    });
    expect(octalToPermissions("1777")).toMatchObject({
      octal: "1777",
      symbolic: "rwxrwxrwt",
      special: { setuid: false, setgid: false, sticky: true },
    });
    expect(octalToPermissions("4644").symbolic).toBe("rwSr--r--");
    expect(octalToPermissions("2644").symbolic).toBe("rw-r-Sr--");
    expect(octalToPermissions("1666").symbolic).toBe("rw-rw-rwT");
    expect(octalToPermissions("6755")).toMatchObject({
      octal: "6755",
      symbolic: "rwsr-sr-x",
      special: { setuid: true, setgid: true, sticky: false },
    });
  });

  it("converts symbolic permissions back to octal", () => {
    expect(symbolicToPermissions("rwxr-xr-x").octal).toBe("755");
    expect(symbolicToPermissions("rw-r--r--").octal).toBe("644");
    expect(symbolicToPermissions("-rw-r--r--").octal).toBe("644");
    expect(symbolicToPermissions("drwxr-xr-x").octal).toBe("755");
    expect(symbolicToPermissions("rwsr-xr-x").octal).toBe("4755");
    expect(symbolicToPermissions("rwxr-sr-x").octal).toBe("2755");
    expect(symbolicToPermissions("rwxrwxrwt").octal).toBe("1777");
    expect(symbolicToPermissions("rwSr--r--").octal).toBe("4644");
    expect(symbolicToPermissions("rw-rw-rwT").octal).toBe("1666");
  });

  it("round-trips every preset and several special modes", () => {
    for (const mode of ["644", "755", "600", "700", "775", "777", "4755", "1777", "2644", "6755"]) {
      const first = octalToPermissions(mode);
      expect(symbolicToPermissions(first.symbolic).octal).toBe(mode);
      expect(octalToPermissions(symbolicToPermissions(first.symbolic).octal).symbolic).toBe(
        first.symbolic,
      );
    }
  });

  it("auto-detects octal and symbolic input", () => {
    expect(convertPermissions("755").symbolic).toBe("rwxr-xr-x");
    expect(convertPermissions(" rwxr-xr-x ").octal).toBe("755");
    expect(convertPermissions("drwxr-xr-x").octal).toBe("755");
  });

  it("rejects invalid octal and symbolic values", () => {
    expect(() => octalToPermissions("")).toThrowError(PermissionToolError);
    expect(() => octalToPermissions("888")).toThrowError(/digits 0 to 7/);
    expect(() => octalToPermissions("12")).toThrowError(/three digits/);
    expect(() => octalToPermissions("77777")).toThrowError(/three digits/);
    expect(() => octalToPermissions("75a")).toThrowError(PermissionToolError);

    expect(() => symbolicToPermissions("")).toThrowError(PermissionToolError);
    expect(() => symbolicToPermissions("rwx")).toThrowError(/9 characters/);
    expect(() => symbolicToPermissions("rwzr-xr-x")).toThrowError(/not valid in the owner/);
    expect(() => symbolicToPermissions("rwxrwxrwS")).toThrowError(/not valid in the other/);
    expect(() => symbolicToPermissions("-rw-r--r")).toThrowError(/9 characters/);
    expect(symbolicToPermissions("rwxr-xr-t").octal).toBe("1755");
    expect(() => symbolicToPermissions("rwxr-xr-s")).toThrowError(/not valid in the other/);
  });
});
