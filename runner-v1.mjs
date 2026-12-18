import fs from "node:fs";

const boxes = new Map();
const VALID_NAME = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function makeBox(name, value, kind = "const") {
  if (!VALID_NAME.test(name)) {
    throw new Error(`Invalid box name: "${name}"`);
  }
  if (boxes.has(name)) {
    throw new Error(`Duplicate box "${name}" (already declared as ${boxes.get(name).kind})`);
  }
  boxes.set(name, { value, kind });
  return `${kind} ${name} = ${JSON.stringify(value)}`;
}

function objToValues(obj) {
  return Object.values(obj);
}

function objToEntries(obj) {
  return Object.entries(obj);
}

function entriesToObj(entries) {
  return Object.fromEntries(entries);
}

function arrToSetStr(arr) {
  return new Set(arr.map((item) => String(item)));
}

function parseLiteral(raw) {
  const normalized = raw.replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":');
  return JSON.parse(normalized);
}

function runCntFile(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);

  lines.forEach((rawLine, index) => {
    const lineNum = index + 1;
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) return;

    try {
      if (line.startsWith("box ")) {
        const match = line.match(/^box\s+(const|let)\s+([A-Za-z0-9_$]+)\s*=\s*(.+)$/);
        if (!match) throw new Error("Syntax: box <const|let> <name> = <value>");
        const [, kind, name, rawVal] = match;
        const value = parseLiteral(rawVal);
        const jsPreview = makeBox(name, value, kind);
        console.log(`[L${lineNum}] ${jsPreview}  // box="${name}" ->`, boxes.get(name).value);
      } else if (line.startsWith("obj_to_values ")) {
        const obj = parseLiteral(line.slice("obj_to_values ".length).trim());
        console.log(`[L${lineNum}] obj_to_values ->`, objToValues(obj));
      } else if (line.startsWith("obj_to_entries ")) {
        const obj = parseLiteral(line.slice("obj_to_entries ".length).trim());
        console.log(`[L${lineNum}] obj_to_entries ->`, objToEntries(obj));
      } else if (line.startsWith("entries_to_obj ")) {
        const entries = parseLiteral(line.slice("entries_to_obj ".length).trim());
        console.log(`[L${lineNum}] entries_to_obj ->`, entriesToObj(entries));
      } else if (line.startsWith("arr_to_set_str ")) {
        const arr = parseLiteral(line.slice("arr_to_set_str ".length).trim());
        const set = arrToSetStr(arr);
        console.log(`[L${lineNum}] arr_to_set_str ->`, set, [...set]);
      } else {
        throw new Error(`Unknown command: "${line}"`);
      }
    } catch (err) {
      console.error(`[L${lineNum}] ERROR: ${err.message}`);
    }
  });
}

const target = process.argv[2];
if (!target || !target.endsWith(".cnt")) {
  console.error("Usage: node runner.mjs <file.cnt>");
  process.exit(1);
}

runCntFile(target);
