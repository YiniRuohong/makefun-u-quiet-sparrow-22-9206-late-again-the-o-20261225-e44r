import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert";
import { sentence } from "./sentence.ts";

export interface Validation {
  ok: boolean;
  length: number;
  reason?: string;
}

export function validateSentence(text: string): Validation {
  const length = [...text].length;
  if (length < 1) {
    return { ok: false, length, reason: "sentence is empty" };
  }
  if (length > 199) {
    return { ok: false, length, reason: "sentence exceeds 199 characters" };
  }
  return { ok: true, length };
}

export function writeEntry(text: string, outPath: string): string {
  const target = resolve(outPath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, text + "\n", "utf8");
  return target;
}

const isEntryPoint = process.argv[1] === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  const check = validateSentence(sentence);
  if (!check.ok) {
    console.error(check.reason);
    process.exit(1);
  }
  assert(
    sentence === sentence.trimEnd() && check.length >= 1 && check.length <= 199,
    "sentence must have no trailing whitespace and be 1-199 characters",
  );
  const outPath = process.env.MAKEFUN_OUTPUT ?? "/output/entry.txt";
  const written = writeEntry(sentence, outPath);
  console.log(`wrote: ${written}`);
  console.log(`length: ${check.length}`);
}