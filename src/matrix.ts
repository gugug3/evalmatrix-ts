import { readFileSync } from 'node:fs';
import type { Fixture, MatrixConfig } from './types.ts';

const LF = String.fromCharCode(10);

export function parseIni(text: string): Record<string, Record<string, string>> {
  const result: Record<string, Record<string, string>> = {};
  let section = '';
  for (const rawLine of text.split(LF)) {
    const line = rawLine.trim();
    if (line === '' || line.startsWith('#') || line.startsWith(';')) continue;
    if (line.startsWith('[') && line.endsWith(']')) {
      section = line.slice(1, -1).trim();
      result[section] ??= {};
      continue;
    }
    const eq = line.indexOf('=');
    if (eq < 1 || section === '') continue;
    result[section][line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
  }
  return result;
}

function splitList(value: string): string[] {
  return value.split(',').map((item) => item.trim()).filter((item) => item.length > 0);
}

export function loadMatrix(path: string): MatrixConfig {
  const ini = parseIni(readFileSync(path, 'utf8'));
  const section = ini.matrix;
  if (!section) throw new Error('missing [matrix] section');
  const variants = splitList(section.variants ?? '');
  if (variants.length === 0) throw new Error('matrix.variants is empty');
  if (new Set(variants).size !== variants.length) throw new Error('duplicate variant name');
  const fixturesPath = section.fixtures ?? '';
  if (fixturesPath === '') throw new Error('matrix.fixtures is empty');
  const minHits = Number.parseInt(section.min_hits ?? '1', 10);
  if (!Number.isFinite(minHits) || minHits < 1) throw new Error('matrix.min_hits must be >= 1');
  return { variants, fixturesPath, minHits };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asStringArray(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) return null;
  return value;
}

function asOutputs(value: unknown): Record<string, string> | null {
  if (!isRecord(value)) return null;
  const result: Record<string, string> = {};
  for (const [key, item] of Object.entries(value)) {
    if (typeof item !== 'string') return null;
    result[key] = item;
  }
  return result;
}

export function parseJsonl(text: string): Fixture[] {
  const fixtures: Fixture[] = [];
  for (const [index, rawLine] of text.split(LF).entries()) {
    const line = rawLine.trim();
    if (line === '') continue;
    let value: unknown;
    try {
      value = JSON.parse(line);
    } catch {
      throw new Error(`invalid JSON on line ${index + 1}`);
    }
    if (!isRecord(value)) throw new Error(`fixture line ${index + 1} is not an object`);
    const expected = asStringArray(value.expected);
    const outputs = asOutputs(value.outputs);
    if (typeof value.id !== 'string' || typeof value.prompt !== 'string' || !expected || !outputs) {
      throw new Error(`fixture line ${index + 1} has invalid fields`);
    }
    fixtures.push({ id: value.id, prompt: value.prompt, expected, outputs });
  }
  return fixtures;
}

export function loadFixtures(path: string): Fixture[] {
  return parseJsonl(readFileSync(path, 'utf8'));
}
