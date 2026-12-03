/**
 * Verifies every locale dictionary against the English source of truth:
 *  - same set of keys (no missing / extra)
 *  - values are non-empty strings
 *  - valid ICU MessageFormat syntax
 *  - same set of {placeholders} as English
 *
 *   npm run i18n:check
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse, TYPE, type MessageFormatElement } from "@formatjs/icu-messageformat-parser";
import { DEFAULT_LOCALE, LOCALES } from "../src/i18n/languages";

type Json = string | { [key: string]: Json };

const root = join(__dirname, "..", "messages");
const load = (locale: string): Json => JSON.parse(readFileSync(join(root, `${locale}.json`), "utf8")) as Json;

function flatten(node: Json, prefix = "", out: Record<string, string> = {}): Record<string, string> {
  if (typeof node === "string") {
    out[prefix] = node;
    return out;
  }
  for (const [key, value] of Object.entries(node)) flatten(value, prefix ? `${prefix}.${key}` : key, out);
  return out;
}

function placeholders(elements: MessageFormatElement[], acc = new Set<string>()): Set<string> {
  for (const el of elements) {
    switch (el.type) {
      case TYPE.argument:
      case TYPE.number:
      case TYPE.date:
      case TYPE.time:
        acc.add(el.value);
        break;
      case TYPE.plural:
      case TYPE.select:
        acc.add(el.value);
        for (const option of Object.values(el.options)) placeholders(option.value, acc);
        break;
      case TYPE.tag:
        placeholders(el.children, acc);
        break;
      default:
        break;
    }
  }
  return acc;
}

const source = flatten(load(DEFAULT_LOCALE));
const sourceKeys = Object.keys(source);
const errors: string[] = [];

// Optional: `tsx scripts/check-i18n.ts th km` checks only those locales (handy while translating one language).
const only = process.argv.slice(2);
const toCheck = only.length > 0 ? LOCALES.filter((l) => only.includes(l)) : LOCALES;
if (only.length > 0 && toCheck.length !== only.length) {
  console.error(`Unknown locale(s): ${only.filter((o) => !(LOCALES as readonly string[]).includes(o)).join(", ")}`);
  process.exit(1);
}

for (const locale of toCheck) {
  const messages = flatten(load(locale));
  const keys = new Set(Object.keys(messages));

  for (const key of sourceKeys) {
    if (!keys.has(key)) {
      errors.push(`[${locale}] missing key: ${key}`);
      continue;
    }
    const value = messages[key] ?? "";
    if (value.trim() === "") {
      errors.push(`[${locale}] empty value: ${key}`);
      continue;
    }
    try {
      const got = placeholders(parse(value));
      const want = placeholders(parse(source[key] ?? ""));
      // Plural-only helpers ("#") are not arguments; compare named placeholders only.
      for (const name of want) if (!got.has(name)) errors.push(`[${locale}] ${key}: missing {${name}}`);
      for (const name of got) if (!want.has(name)) errors.push(`[${locale}] ${key}: unexpected {${name}}`);
    } catch (error) {
      errors.push(`[${locale}] ${key}: invalid ICU message — ${(error as Error).message}`);
    }
  }
  for (const key of keys) if (!(key in source)) errors.push(`[${locale}] extra key not in ${DEFAULT_LOCALE}: ${key}`);
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  console.error(`\n✖ i18n check failed with ${errors.length} problem(s).`);
  process.exit(1);
}
console.log(`✔ i18n OK — ${toCheck.length} locales × ${sourceKeys.length} keys, ICU syntax and placeholders match.`);
