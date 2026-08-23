# evalmatrix-ts

Run prompt variants over JSONL fixtures and write a markdown score table.

## Quick start

```sh
git clone https://github.com/gugug3/evalmatrix-ts.git
cd evalmatrix-ts
node --experimental-strip-types src/cli.ts matrix.ini --out report.md
```

`matrix.ini` names the variants, points at a fixture stream, and sets the pass threshold.

```ini
[matrix]
variants = baseline, strict
fixtures = rpc.jsonl
min_hits = 2
```

Each fixture is one JSON object per line. It carries the prompt, expected terms, and recorded outputs for every variant.

```json
{"id":"rpc-timeout","prompt":"Which endpoint should retry?","expected":["retry","timeout"],"outputs":{"baseline":"Retry the endpoint after timeout.","strict":"Use timeout, then retry once."}}
```

## Output

The runner writes a compact table and prints a one-line summary.

```text
# Eval matrix report

Variants: baseline, strict
Fixtures: 1
Pass threshold: 2 keyword hits
Passing cells: 2/2

| fixture | baseline | strict |
| --- | --- | --- |
| rpc-timeout | 2/2 pass | 2/2 pass |
```

## How it works

- Parse `[matrix]` from the ini file.
- Resolve `fixtures` relative to the ini file.
- Read JSONL rows, ignoring blank lines.
- Count expected terms found in each recorded output.
- Mark a cell passing when hits meet `min_hits`.
- Write the markdown report to `--out`.

## Options

- `matrix.ini` is the only positional argument.
- `--out report.md` sets the report path. Default: `report.md`.
- `--help` prints usage and exits.

Exit code `0` means the report was written. Exit code `2` means usage, input, or parse failure.

## Development

```sh
node --experimental-strip-types --test tests/*.test.ts
node --experimental-strip-types --check src/cli.ts
```

The code uses Node built-ins only. No package install is required. Fixtures stay local; the runner never calls a network service.

## Limits

Scoring is keyword based. It is useful for quick regression checks, not for judging answer quality. Variants must have recorded outputs in each fixture row.
