# cnt-machine - .cnt to .result Data Converter

cnt-machine by Gudiyada Vasu converts `.cnt` files to `.result` files with generated id for backend use.

Install: `npm install -g cnt-machine`
Run: `cnt-machine sample.cnt`

Rules:
- `25 cnt words` -> `"twenty five"` number to English words
- `[vasu, shyam] cnt set_str` -> `["vasu","shyam"]`
- `age:const:30 cnt box` -> box object
- values, entries, obj: array to object, object to array conversion

Keywords: cnt file, result file, data type converter, number to words, backend converter.
Also available: VS Code extension CNT Machine, Acode plugin CNT Machine.
