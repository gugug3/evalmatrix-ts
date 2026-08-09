import test from 'node:test';
import assert from 'node:assert/strict';
import { parseIni, parseJsonl } from '../src/matrix.ts';
import { renderMarkdown, scoreMatrix } from '../src/report.ts';
import type { Fixture, MatrixConfig } from '../src/types.ts';

const config: MatrixConfig = {
  variants: ['baseline', 'strict'],
  fixturesPath: 'rpc.jsonl',
  minHits: 2,
};

const fixtures: Fixture[] = [
  {
    id: 'rpc-timeout',
    prompt: 'Which endpoint should retry?',
    expected: ['retry', 'timeout'],
    outputs: {
      baseline: 'Retry the endpoint after timeout.',
      strict: 'Use timeout, then retry once.',
    },
  },
];

test('parseIni reads sections and skips comments', () => {
  const ini = parseIni('# note\n[matrix]\nvariants = baseline, strict\nfixtures = rpc.jsonl\n');
  assert.deepEqual(ini.matrix, { variants: 'baseline, strict', fixtures: 'rpc.jsonl' });
});

test('parseJsonl reads one fixture per line', () => {
  const text = JSON.stringify(fixtures[0]) + String.fromCharCode(10) + String.fromCharCode(10);
  assert.equal(parseJsonl(text).length, 1);
});

test('parseJsonl rejects invalid fields', () => {
  assert.throws(() => parseJsonl('{"id":"x"}\n'), /invalid fields/);
});

test('scoreMatrix counts passing cells', () => {
  const result = scoreMatrix(config, fixtures);
  assert.equal(result.total, 2);
  assert.equal(result.passed, 2);
  assert.equal(result.fixtures[0].cells[0].hits, 2);
});

test('renderMarkdown includes table rows', () => {
  const markdown = renderMarkdown(scoreMatrix(config, fixtures));
  assert.ok(markdown.includes('rpc-timeout'));
  assert.ok(markdown.includes('Passing cells: 2/2'));
});
