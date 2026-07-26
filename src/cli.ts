import { writeFileSync } from 'node:fs';
import { dirname, isAbsolute, resolve } from 'node:path';
import { loadFixtures, loadMatrix } from './matrix.ts';
import { renderMarkdown, scoreMatrix } from './report.ts';

interface CliArgs {
  matrix: string;
  out: string;
}

function usage(): string {
  return 'usage: evalmatrix matrix.ini --out report.md';
}

function parseArgs(argv: string[]): CliArgs {
  let matrix = '';
  let out = 'report.md';
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') throw new Error(usage());
    if (arg === '--out') {
      out = argv[index + 1] ?? '';
      index += 1;
    } else if (arg.startsWith('--out=')) {
      out = arg.slice(6);
    } else if (arg.startsWith('-')) {
      throw new Error(`unknown option ${arg}`);
    } else if (matrix === '') {
      matrix = arg;
    } else {
      throw new Error(`unexpected argument ${arg}`);
    }
  }
  if (matrix === '') throw new Error('missing matrix.ini');
  if (out === '') throw new Error('missing --out value');
  return { matrix, out };
}

export function run(argv: string[]): number {
  try {
    const args = parseArgs(argv);
    const matrixPath = resolve(process.cwd(), args.matrix);
    const config = loadMatrix(matrixPath);
    const fixturesPath = isAbsolute(config.fixturesPath)
      ? config.fixturesPath
      : resolve(dirname(matrixPath), config.fixturesPath);
    const fixtures = loadFixtures(fixturesPath);
    if (fixtures.length === 0) throw new Error('no fixtures found');
    const result = scoreMatrix(config, fixtures);
    const outPath = resolve(process.cwd(), args.out);
    writeFileSync(outPath, renderMarkdown(result), 'utf8');
    console.log(`wrote ${outPath}: ${result.passed}/${result.total} cells pass`);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`evalmatrix: ${message}`);
    return 2;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exitCode = run(process.argv.slice(2));
}
