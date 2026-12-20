import { EngineError, percentile, XorShift32 } from "./math.ts";

export interface MonteCarloInput {
  spot: number;
  mu: number;
  sigma: number;
  years: number;
  steps: number;
  paths: number;
  seed: number;
}

export interface MonteCarloResult {
  terminals: number[];
  samplePaths: number[][];
  mean: number;
  median: number;
  p5: number;
  p95: number;
  probabilityOfLoss: number;
  histogram: { from: number; to: number; count: number }[];
}

function average(values: number[]): number {
  let sum = 0;
  for (const value of values) sum += value;
  return sum / values.length;
}

export function monteCarloTerminals(input: MonteCarloInput): MonteCarloResult {
  const { spot, mu, sigma, years, steps, paths, seed } = input;
  if (!(spot > 0)) throw new EngineError("السعر الابتدائي يجب أن يكون أكبر من صفر");
  if (!(years > 0) || !Number.isInteger(steps) || steps < 1) {
    throw new EngineError("المدة وعدد الخطوات غير صالحة");
  }
  if (!Number.isInteger(paths) || paths < 1 || paths > 20000) {
    throw new EngineError("عدد المسارات بين 1 و 20000");
  }
  if (!(sigma >= 0)) throw new EngineError("التقلب لا يكون سالبًا");

  const dt = years / steps;
  const rng = new XorShift32(seed);
  const terminals: number[] = [];
  const sampleCount = Math.min(6, paths);
  const samplePaths: number[][] = Array.from({ length: sampleCount }, () => [spot]);
  const drift = (mu - 0.5 * sigma * sigma) * dt;
  const shock = sigma * Math.sqrt(dt);

  for (let path = 0; path < paths; path++) {
    let price = spot;
    for (let step = 0; step < steps; step++) {
      const z = sigma === 0 ? 0 : rng.nextGaussian();
      price *= Math.exp(drift + shock * z);
      if (path < sampleCount) samplePaths[path]!.push(price);
    }
    terminals.push(price);
  }

  const losses = terminals.filter((value) => value < spot).length;
  return {
    terminals,
    samplePaths,
    mean: average(terminals),
    median: percentile(terminals, 0.5),
    p5: percentile(terminals, 0.05),
    p95: percentile(terminals, 0.95),
    probabilityOfLoss: losses / terminals.length,
    histogram: histogram(terminals, 12),
  };
}

function histogram(values: number[], bins: number): { from: number; to: number; count: number }[] {
  let low = Math.min(...values);
  let high = Math.max(...values);
  if (low === high) {
    low -= 1;
    high += 1;
  }
  const width = (high - low) / bins;
  const counts = Array.from({ length: bins }, () => 0);
  for (const value of values) {
    const index = Math.min(bins - 1, Math.max(0, Math.floor((value - low) / width)));
    counts[index]! += 1;
  }
  return counts.map((count, index) => ({
    from: low + index * width,
    to: low + (index + 1) * width,
    count,
  }));
}
