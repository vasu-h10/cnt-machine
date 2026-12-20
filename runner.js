#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const NUMBER_WORDS = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const TENS_WORDS = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];

function readCnt(filePath) {
  return fs.readFileSync(filePath, "utf8").split(/\r?\n/);
}

function parseCntLine(rawLine, lineNum) {
  const clean = rawLine.replace(/#.*$/, "").trim();
  if (!clean) return null;
  const match = clean.match(/^(.+?)\s+cnt\s+([a-z0-9_]+)$/i);
  if (!match) throw new Error(`Line ${lineNum}: expected "<input> cnt <target>"`);
  return { rawInput: match[1].trim(), target: match[2].toLowerCase(), lineNum };
}

function parseLooseValue(raw) {
  if (/^-?\d+(\.\d+)?$/.test(raw)) return Number(raw);
  const quotedArray = raw.replace(/\[\s*([^\[\]"]+?)\s*\]/, (_, inner) => {
    const items = inner.split(",").map((s) => JSON.stringify(s.trim()));
    return `[${items.join(",")}]`;
  });
  return JSON.parse(quotedArray);
}

function runConvertWorker({ rawInput, target }) {
  if (target === "words") {
    const n = Number(rawInput);
    if (!Number.isInteger(n) || n < 0 || n > 99) {
      throw new Error(`words supports 0..99, got "${rawInput}"`);
    }
    if (n < 20) return NUMBER_WORDS[n];
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return ones === 0 ? TENS_WORDS[tens] : TENS_WORDS[tens] + " " + NUMBER_WORDS[ones];
  }
  if (target === "box") {
    const [name, kind = "const", rawVal] = rawInput.split(":");
    if (!/^[A-Za-z_$][\w$]*$/.test(name)) throw new Error(`Invalid box name "${name}"`);
    if (kind !== "const" && kind !== "let") throw new Error(`Box kind must be const or let`);
    return { name, kind, value: parseLooseValue(rawVal) };
  }
  const value = parseLooseValue(rawInput);
  if (target === "set_str") return [...new Set(value.map(String))];
  if (target === "values") return Object.values(value);
  if (target === "entries") return Object.entries(value);
  if (target === "obj") return Object.fromEntries(value);
  throw new Error(`Unknown target "${target}"`);
}

function generateId(target, normalizedValue) {
  const digest = crypto
    .createHash("sha256")
    .update(`${target}::${JSON.stringify(normalizedValue)}`)
    .digest("hex");
  return `cnt_${digest.slice(0, 4)}`;
}

function writeResults(cntPath, records) {
  const base = cntPath.replace(/\.cnt$/, "");
  const resultLines = records.map(
    (r) => `${r.id} : ${JSON.stringify(r.output)} | meta: ${r.rawInput} cnt ${r.target}`
  );
  fs.writeFileSync(`${base}.result`, resultLines.join("\n") + "\n", "utf8");
  const lookup = Object.fromEntries(records.map((r) => [r.id, r.output]));
  fs.writeFileSync(`${base}.result.json`, JSON.stringify(lookup, null, 2) + "\n", "utf8");
}

const inputFile = process.argv[2];
if (!inputFile?.endsWith(".cnt")) {
  console.error("Usage: node runner.mjs <file.cnt>");
  process.exit(1);
}

const lines = readCnt(inputFile);
const records = [];
const idToSig = new Map();

lines.forEach((line, idx) => {
  const parsed = parseCntLine(line, idx + 1);
  if (!parsed) return;
  const output = runConvertWorker(parsed);
  const id = generateId(parsed.target, output);
  const sig = `${parsed.target}:${JSON.stringify(output)}`;
  if (idToSig.has(id) && idToSig.get(id) !== sig) {
    throw new Error(`ID collision on ${id}`);
  }
  idToSig.set(id, sig);
  records.push({ ...parsed, id, output });
});

writeResults(path.resolve(inputFile), records);
console.log(`Wrote ${records.length} records.`);
