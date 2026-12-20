import { invNorm, maxDrawdown, mean, percentile, sampleStdev } from "./math.ts";

export interface RiskResult {
  mean: number;
  stdev: number;
  annualizedVolatility: number;
  sharpe: number;
  sortino: number;
  historicalVar: number;
  parametricVar: number;
  cvar: number;
  maxDrawdown: number;
}

export function returnsFromPrices(prices: number[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    const previous = prices[i - 1]!;
    out.push(previous === 0 ? 0 : prices[i]! / previous - 1);
  }
  return out;
}

export function equityFromReturns(returns: number[], start = 1): number[] {
  const curve = [start];
  for (const value of returns) curve.push(curve[curve.length - 1]! * (1 + value));
  return curve;
}

/** Historical CVaR as the mean of the worst ceil(alpha * n) returns. */
export function expectedShortfall(returns: number[], alpha: number): number {
  const ordered = [...returns].sort((a, b) => a - b);
  const count = Math.max(1, Math.ceil(alpha * ordered.length));
  return mean(ordered.slice(0, count));
}

export function sharpeRatio(returns: number[], periodsPerYear: number, riskFreePerPeriod = 0): number {
  if (returns.length < 2) return 0;
  const excess = mean(returns) - riskFreePerPeriod;
  const sigma = sampleStdev(returns);
  if (sigma === 0) return 0;
  return (excess / sigma) * Math.sqrt(periodsPerYear);
}

export function sortinoRatio(returns: number[], periodsPerYear: number, riskFreePerPeriod = 0): number {
  if (returns.length < 2) return 0;
  const excess = mean(returns) - riskFreePerPeriod;
  let sum = 0;
  for (const value of returns) {
    const downside = Math.min(0, value - riskFreePerPeriod);
    sum += downside * downside;
  }
  const downsideDeviation = Math.sqrt(sum / (returns.length - 1));
  if (downsideDeviation === 0) return 0;
  return (excess / downsideDeviation) * Math.sqrt(periodsPerYear);
}

/** Losses are positive numbers. VaR/CVaR use the left tail at `alpha`. */
export function riskReport(returns: number[], alpha = 0.05, periodsPerYear = 12): RiskResult {
  const mu = mean(returns);
  const sigma = returns.length < 2 ? 0 : sampleStdev(returns);
  const historical = percentile(returns, alpha);
  const parametric = mu + invNorm(alpha) * sigma;
  const shortfall = expectedShortfall(returns, alpha);
  return {
    mean: mu,
    stdev: sigma,
    annualizedVolatility: sigma * Math.sqrt(periodsPerYear),
    sharpe: sharpeRatio(returns, periodsPerYear),
    sortino: sortinoRatio(returns, periodsPerYear),
    historicalVar: Math.max(0, -historical),
    parametricVar: Math.max(0, -parametric),
    cvar: Math.max(0, -shortfall),
    maxDrawdown: maxDrawdown(equityFromReturns(returns)),
  };
}
