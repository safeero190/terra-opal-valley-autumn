import { combinations, normalCdf, normalPdf } from "./math.ts";

export { combinations, normalCdf, normalPdf };

export function binomialPmf(n: number, k: number, p: number): number {
  if (!Number.isInteger(n) || n < 0 || !Number.isInteger(k) || k < 0 || k > n) return 0;
  if (!(p >= 0 && p <= 1)) return 0;
  return combinations(n, k) * p ** k * (1 - p) ** (n - k);
}

export function binomialCdf(n: number, k: number, p: number): number {
  if (!Number.isInteger(n) || n < 0) return 0;
  const last = Math.min(n, Math.max(0, Math.floor(k)));
  let sum = 0;
  for (let i = 0; i <= last; i++) sum += binomialPmf(n, i, p);
  return sum;
}

export interface BayesResult {
  evidence: number;
  posterior: number;
}

/** P(H|E) from prior P(H), likelihood P(E|H), and false-positive rate P(E|¬H). */
export function bayes(prior: number, likelihood: number, falsePositive: number): BayesResult {
  const evidence = likelihood * prior + falsePositive * (1 - prior);
  const posterior = evidence === 0 ? 0 : (likelihood * prior) / evidence;
  return { evidence, posterior };
}

export function independentIntersection(a: number, b: number): number {
  return a * b;
}

export function union(a: number, b: number, intersection: number): number {
  return a + b - intersection;
}

export function conditional(intersection: number, condition: number): number {
  if (condition === 0) return 0;
  return intersection / condition;
}
