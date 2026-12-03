// Sorry About the API Bill — entry runner (Node 22, stdlib only).
//
// Writes the locked entry message to entry.txt. The message is a plain
// string constant; the runner only decides *where* it goes, then writes
// it byte-identically with no trailing newline.

import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";

const MESSAGE =
  "Good morning. I spent the month's API budget overnight. I've switched myself off. The invoice is attached.";

const FALLBACK_OUTPUT = "/output/entry.txt";

function asFilePath(raw: string): string {
  // A directory argument means entry.txt inside it; anything else is the
  // file itself. statSync throws for a missing path, which we read as
  // "not an existing directory, so treat it as a file path".
  const candidate = resolve(raw);
  try {
    if (statSync(candidate).isDirectory()) {
      return join(candidate, "entry.txt");
    }
  } catch {
    // Missing path: keep it as a file path and create its parent below.
  }
  return candidate;
}

function pickDestination(): string {
  const fromDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromDir !== undefined && fromDir !== "") {
    // Absolute env values are used exactly as given; relative ones
    // resolve against the working directory (resolve() does both).
    return join(resolve(fromDir), "entry.txt");
  }

  const fromPath = process.env.OUTPUT_PATH;
  if (fromPath !== undefined && fromPath !== "") {
    return asFilePath(fromPath);
  }

  const arg = process.argv[2];
  if (arg !== undefined && arg !== "") {
    return asFilePath(arg);
  }

  return FALLBACK_OUTPUT;
}

function main(): void {
  const destination = pickDestination();
  const folder = dirname(destination);
  mkdirSync(folder, { recursive: true });
  writeFileSync(destination, MESSAGE, "utf8");
}

main();
