import type { Fixture, FixtureScore, MatrixConfig, RunResult } from './types.ts';

const LF = String.fromCharCode(10);

export function scoreOutput(output: string, expected: string[]): number {
  const text = output.toLowerCase();
  return expected.filter((term) => text.includes(term.toLowerCase())).length;
}

export function scoreFixture(fixture: Fixture, variants: string[], minHits: number): FixtureScore {
  const cells = variants.map((variant) => {
    const hits = scoreOutput(fixture.outputs[variant] ?? '', fixture.expected);
    return { variant, hits, total: fixture.expected.length, pass: hits >= minHits };
  });
  return { id: fixture.id, cells };
}

export function scoreMatrix(config: MatrixConfig, fixtures: Fixture[]): RunResult {
  const rows = fixtures.map((fixture) => scoreFixture(fixture, config.variants, config.minHits));
  const cells = rows.flatMap((row) => row.cells);
  return {
    variants: config.variants,
    threshold: config.minHits,
    fixtures: rows,
    passed: cells.filter((cell) => cell.pass).length,
    total: cells.length,
  };
}

export function renderMarkdown(result: RunResult): string {
  const lines = [
    '# Eval matrix report',
    '',
    `Variants: ${result.variants.join(', ')}`,
    `Fixtures: ${result.fixtures.length}`,
    `Pass threshold: ${result.threshold} keyword hits`,
    `Passing cells: ${result.passed}/${result.total}`,
    '',
    `| fixture | ${result.variants.join(' | ')} |`,
    `| --- | ${result.variants.map(() => '---').join(' | ')} |`,
  ];
  for (const fixture of result.fixtures) {
    const cells = fixture.cells.map((cell) => `${cell.hits}/${cell.total} ${cell.pass ? 'pass' : 'fail'}`);
    lines.push(`| ${fixture.id} | ${cells.join(' | ')} |`);
  }
  return lines.join(LF) + LF;
}
