import { maxDrawdown } from "./math.ts";
import { sharpeRatio } from "./risk.ts";

export interface BacktestResult {
  equity: number[];
  buyHold: number[];
  totalReturn: number;
  buyHoldReturn: number;
  maxDrawdown: number;
  sharpe: number;
  winRate: number;
  trades: number;
  periodsInMarket: number;
}

function windowMean(prices: number[], end: number, window: number): number | null {
  if (end + 1 < window || window < 1) return null;
  let sum = 0;
  for (let i = end - window + 1; i <= end; i++) sum += prices[i]!;
  return sum / window;
}

/**
 * Long-only moving-average cross. The signal at the close of t-1
 * earns the return from t-1 to t, so the test does not look ahead.
 */
export function backtestMovingAverage(
  prices: number[],
  fast: number,
  slow: number,
  periodsPerYear = 12,
): BacktestResult {
  const equity = [1];
  const buyHold = [1];
  const strategyReturns: number[] = [];
  let previous = 0;
  let trades = 0;
  let wins = 0;
  let periodsInMarket = 0;

  for (let t = 1; t < prices.length; t++) {
    const previousPrice = prices[t - 1]!;
    const change = previousPrice === 0 ? 0 : prices[t]! / previousPrice - 1;
    const fastMean = windowMean(prices, t - 1, fast);
    const slowMean = windowMean(prices, t - 1, slow);
    const position = fastMean != null && slowMean != null && fastMean > slowMean ? 1 : 0;
    if (previous === 0 && position === 1) trades += 1;
    if (previous === 1) {
      periodsInMarket += 1;
      if (change > 0) wins += 1;
    }
    const earned = previous * change;
    strategyReturns.push(earned);
    equity.push(equity[equity.length - 1]! * (1 + earned));
    buyHold.push(buyHold[buyHold.length - 1]! * (1 + change));
    previous = position;
  }

  return {
    equity,
    buyHold,
    totalReturn: equity[equity.length - 1]! - 1,
    buyHoldReturn: buyHold[buyHold.length - 1]! - 1,
    maxDrawdown: maxDrawdown(equity),
    sharpe: sharpeRatio(strategyReturns, periodsPerYear),
    winRate: periodsInMarket === 0 ? 0 : wins / periodsInMarket,
    trades,
    periodsInMarket,
  };
}
