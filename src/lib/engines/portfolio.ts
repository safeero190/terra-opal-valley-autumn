import { EngineError, invertMatrix, mean, sampleVariance } from "./math.ts";

export interface PortfolioResult {
  means: number[];
  covariance: number[][];
  correlation: number[][];
  expectedReturn: number;
  variance: number;
  volatility: number;
  minimumVarianceWeights: number[];
}

export function covarianceMatrix(series: number[][]): number[][] {
  const assets = series.length;
  if (assets === 0) throw new EngineError("لا توجد أصول");
  const length = series[0]!.length;
  if (length < 2) throw new EngineError("يلزم رصدان على الأقل لكل أصل");
  if (series.some((row) => row.length !== length)) {
    throw new EngineError("سلاسل العوائد يجب أن تتساوى في الطول");
  }
  const centers = series.map((row) => mean(row));
  const matrix = Array.from({ length: assets }, () => Array.from({ length: assets }, () => 0));
  for (let i = 0; i < assets; i++) {
    for (let j = i; j < assets; j++) {
      let sum = 0;
      for (let t = 0; t < length; t++) {
        sum += (series[i]![t]! - centers[i]!) * (series[j]![t]! - centers[j]!);
      }
      const value = sum / (length - 1);
      matrix[i]![j] = value;
      matrix[j]![i] = value;
    }
  }
  return matrix;
}

export function correlationMatrix(covariance: number[][]): number[][] {
  const n = covariance.length;
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      const scale = Math.sqrt(covariance[i]![i]! * covariance[j]![j]!);
      if (scale === 0) return i === j ? 1 : 0;
      return covariance[i]![j]! / scale;
    }),
  );
}

export function portfolioVariance(weights: number[], covariance: number[][]): number {
  let variance = 0;
  for (let i = 0; i < weights.length; i++) {
    for (let j = 0; j < weights.length; j++) {
      variance += weights[i]! * covariance[i]![j]! * weights[j]!;
    }
  }
  return variance;
}

/** Fully invested minimum-variance weights. Short positions are allowed. */
export function minimumVarianceWeights(covariance: number[][]): number[] {
  const inverse = invertMatrix(covariance);
  const exposure = inverse.map((row) => row.reduce((sum, value) => sum + value, 0));
  const total = exposure.reduce((sum, value) => sum + value, 0);
  if (Math.abs(total) < 1e-12) throw new EngineError("لا يوجد حل لأقل تباين");
  return exposure.map((value) => value / total);
}

export function analyzePortfolio(series: number[][], weights: number[]): PortfolioResult {
  if (series.length !== weights.length) throw new EngineError("عدد الأوزان لا يطابق الأصول");
  const covariance = covarianceMatrix(series);
  const means = series.map((row) => mean(row));
  const variance = portfolioVariance(weights, covariance);
  const expectedReturn = weights.reduce((sum, weight, index) => sum + weight * means[index]!, 0);
  return {
    means,
    covariance,
    correlation: correlationMatrix(covariance),
    expectedReturn,
    variance,
    volatility: Math.sqrt(Math.max(0, variance)),
    minimumVarianceWeights: minimumVarianceWeights(covariance),
  };
}

export function assetVariance(series: number[]): number {
  return sampleVariance(series);
}
