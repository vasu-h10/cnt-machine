import fs from "node:fs";
const results = JSON.parse(fs.readFileSync("./sample.result.json", "utf8"));
console.log("cnt_b5c1 =", results["cnt_b5c1"]);
console.log("cnt_ca96 =", results["cnt_ca96"]);
console.log("cnt_0138 =", results["cnt_0138"]);
