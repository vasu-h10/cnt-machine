# CNT Convert Specification v2
Created by Gudiyada Vasu, 2026

## Files
- .cnt file: simple convert code, input cnt target
- .result file: converted result with specific generated id
- .result.json file: backend lookup by id

## Syntax
<input> cnt <target>

## Targets
[vasu, shyam] cnt set_str
5 cnt words
{"id": 66, "name": "vishnu"} cnt values
{"id": 66, "name": "vishnu"} cnt entries
[["id", 66], ["name", "vishnu"]] cnt obj
vasu:const:66 cnt box

## Machine
Reader -> Parser -> Convert Worker -> Id Generator -> Result Writer

## Id
Same convert = same id. Id format cnt_xxxx, hash based.

## Rule
If .cnt file changes, run machine again. Old .result is stale.
No eval, no global box. Box is safe data.
