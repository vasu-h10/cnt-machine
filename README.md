# cnt-machine

Convert data types with simple .cnt file. Get .result file with generated id. Use id in backend, no heavy convert coding.

Created by Gudiyada Vasu, 2026.

## Problem
Developers write heavy convert logic again and again: array to object, object to array, number to words, string to box, set, entries, values.

## Solution
Write simple line in .cnt file:
[vasu, shyam] cnt set_str
5 cnt words
{"id": 66, "name": "vishnu"} cnt values

Run specific cnt machine:
node runner.mjs sample.cnt

Get sample.result:
cnt_ca96 : ["vasu","shyam"]
cnt_b5c1 : "five"
cnt_1dae : [66,"vishnu"]

Use id in backend:
const results = JSON.parse(fs.readFileSync("./sample.result.json", "utf8"));
console.log(results["cnt_b5c1"]); // five

## Files
- sample.cnt - simple convert code
- runner.mjs - specific machine
- sample.result - human readable result with id
- sample.result.json - backend lookup
- backend.mjs - demo using id
- SPEC.md - specification v2

## License
MIT
