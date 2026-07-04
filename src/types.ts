export interface Fixture {
  id: string;
  prompt: string;
  expected: string[];
  outputs: Record<string, string>;
}

export interface MatrixConfig {
  variants: string[];
  fixturesPath: string;
  minHits: number;
}

export interface CellScore {
  variant: string;
  hits: number;
  total: number;
  pass: boolean;
}

export interface FixtureScore {
  id: string;
  cells: CellScore[];
}

export interface RunResult {
  variants: string[];
  threshold: number;
  fixtures: FixtureScore[];
  passed: number;
  total: number;
}
