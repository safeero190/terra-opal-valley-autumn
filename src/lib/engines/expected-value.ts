import { EngineError } from "./math.ts";

export interface Outcome {
  label: string;
  probability: number;
  payoff: number;
}

export interface ExpectedValueResult {
  expected: number;
  variance: number;
  stdev: number;
  normalized: boolean;
  outcomes: Outcome[];
}

export function expectedValue(outcomes: Outcome[], normalize = false): ExpectedValueResult {
  if (outcomes.length === 0) throw new EngineError("أضف ناتجًا واحدًا على الأقل");
  const weight = outcomes.reduce((sum, outcome) => sum + outcome.probability, 0);
  if (!(weight > 0)) throw new EngineError("مجموع الاحتمالات يجب أن يكون أكبر من صفر");
  const off = Math.abs(weight - 1) > 1e-6;
  if (off && !normalize) throw new EngineError("مجموع الاحتمالات يجب أن يساوي 1");
  const scaled = outcomes.map((outcome) => ({
    ...outcome,
    probability: off ? outcome.probability / weight : outcome.probability,
  }));
  const expected = scaled.reduce((sum, outcome) => sum + outcome.probability * outcome.payoff, 0);
  const variance = scaled.reduce((sum, outcome) => {
    const delta = outcome.payoff - expected;
    return sum + outcome.probability * delta * delta;
  }, 0);
  return {
    expected,
    variance,
    stdev: Math.sqrt(variance),
    normalized: off,
    outcomes: scaled,
  };
}
