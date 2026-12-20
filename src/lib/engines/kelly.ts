import { EngineError } from "./math.ts";

export interface KellyBinary {
  full: number;
  used: number;
  stake: number;
  growth: number;
  hasEdge: boolean;
}

/** f* = (b p − q) / b, with b the net odds won per unit staked. */
export function binaryKelly(probability: number, netOdds: number): number {
  if (!(probability >= 0 && probability <= 1)) throw new EngineError("الاحتمال بين 0 و 1");
  if (!(netOdds > 0)) throw new EngineError("العائد الصافي يجب أن يكون أكبر من صفر");
  const loss = 1 - probability;
  return (netOdds * probability - loss) / netOdds;
}

export function logGrowth(probability: number, netOdds: number, fraction: number): number {
  if (fraction < 0 || fraction >= 1) return Number.NEGATIVE_INFINITY;
  const winWealth = 1 + netOdds * fraction;
  const loseWealth = 1 - fraction;
  if (winWealth <= 0 || loseWealth <= 0) return Number.NEGATIVE_INFINITY;
  return probability * Math.log(winWealth) + (1 - probability) * Math.log(loseWealth);
}

export function fractionalKelly(
  probability: number,
  netOdds: number,
  fractionOfKelly: number,
  bankroll: number,
): KellyBinary {
  const full = binaryKelly(probability, netOdds);
  const hasEdge = full > 0;
  const used = Math.min(0.999, Math.max(0, full) * Math.max(0, fractionOfKelly));
  return {
    full,
    used,
    stake: bankroll * used,
    growth: hasEdge || used === 0 ? logGrowth(probability, netOdds, used) : 0,
    hasEdge,
  };
}

/** Continuous Kelly for a single asset: excess return / variance. */
export function continuousKelly(excessReturn: number, variance: number): number {
  if (!(variance > 0)) return excessReturn > 0 ? Number.POSITIVE_INFINITY : 0;
  return excessReturn / variance;
}

export interface WeightedPayoff {
  probability: number;
  payoff: number;
}

/**
 * Growth-optimal fraction for discrete net payoffs per unit staked.
 * A unit loss is payoff -1. Matches binary Kelly when payoffs are b and -1.
 */
export function kellyFromOutcomes(outcomes: WeightedPayoff[]): number {
  if (outcomes.length === 0) throw new EngineError("لا توجد نواتج");
  const weight = outcomes.reduce((sum, outcome) => sum + outcome.probability, 0);
  if (!(weight > 0)) throw new EngineError("مجموع الاحتمالات يجب أن يكون أكبر من صفر");
  const scaled = outcomes.map((outcome) => ({
    payoff: outcome.payoff,
    probability: outcome.probability / weight,
  }));
  const worst = Math.min(...scaled.map((outcome) => outcome.payoff));
  const high = worst < 0 ? Math.min(0.999, -0.999 / worst) : 0.999;

  const growth = (fraction: number) => {
    let value = 0;
    for (const outcome of scaled) {
      const wealth = 1 + fraction * outcome.payoff;
      if (wealth <= 0) return Number.NEGATIVE_INFINITY;
      value += outcome.probability * Math.log(wealth);
    }
    return value;
  };

  let left = 0;
  let right = high;
  const phi = (Math.sqrt(5) - 1) / 2;
  let x1 = right - phi * (right - left);
  let x2 = left + phi * (right - left);
  let g1 = growth(x1);
  let g2 = growth(x2);
  for (let i = 0; i < 80; i++) {
    if (g1 < g2) {
      left = x1;
      x1 = x2;
      g1 = g2;
      x2 = left + phi * (right - left);
      g2 = growth(x2);
    } else {
      right = x2;
      x2 = x1;
      g2 = g1;
      x1 = right - phi * (right - left);
      g1 = growth(x1);
    }
  }
  return (left + right) / 2;
}
