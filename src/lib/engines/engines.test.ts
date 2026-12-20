import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { backtestMovingAverage } from "./backtest.ts";
import { expectedValue } from "./expected-value.ts";
import { binaryKelly, continuousKelly, kellyFromOutcomes, logGrowth } from "./kelly.ts";
import { erf, invNorm, invertMatrix, normalCdf, percentile, XorShift32 } from "./math.ts";
import { monteCarloTerminals } from "./monte-carlo.ts";
import { analyzePortfolio, covarianceMatrix } from "./portfolio.ts";
import { bayes, binomialPmf, combinations, union } from "./probability.ts";
import { expectedShortfall, returnsFromPrices, riskReport, sharpeRatio } from "./risk.ts";

describe("probability", () => {
  it("updates a belief with Bayes", () => {
    const result = bayes(0.5, 0.9, 0.1);
    assert.equal(result.evidence, 0.5);
    assert.ok(Math.abs(result.posterior - 0.9) < 1e-12);
  });

  it("computes a fair coin binomial point", () => {
    assert.equal(combinations(5, 2), 10);
    assert.ok(Math.abs(binomialPmf(5, 2, 0.5) - 10 / 32) < 1e-12);
  });

  it("puts half the mass at the standard normal center", () => {
    assert.ok(Math.abs(normalCdf(0) - 0.5) < 1e-6);
    assert.ok(Math.abs(erf(0)) < 1e-12);
    assert.ok(Math.abs(union(0.3, 0.4, 0.12) - 0.58) < 1e-12);
  });
});

describe("expected value", () => {
  it("returns the probability-weighted payoff and variance", () => {
    const result = expectedValue(
      [
        { label: "up", probability: 0.5, payoff: 10 },
        { label: "down", probability: 0.5, payoff: -4 },
      ],
      false,
    );
    assert.equal(result.expected, 3);
    assert.equal(result.variance, 49);
    assert.equal(result.stdev, 7);
  });
});

describe("kelly", () => {
  it("matches the closed form and the growth search", () => {
    assert.ok(Math.abs(binaryKelly(0.6, 1) - 0.2) < 1e-12);
    const searched = kellyFromOutcomes([
      { probability: 0.6, payoff: 1 },
      { probability: 0.4, payoff: -1 },
    ]);
    assert.ok(Math.abs(searched - 0.2) < 1e-4);
    assert.ok(logGrowth(0.6, 1, 0.2) > logGrowth(0.6, 1, 0.5));
    assert.equal(continuousKelly(0.08, 0.04), 2);
  });
});

describe("monte carlo", () => {
  it("stays put when drift and volatility are zero", () => {
    const result = monteCarloTerminals({
      spot: 100,
      mu: 0,
      sigma: 0,
      years: 1,
      steps: 4,
      paths: 5,
      seed: 1,
    });
    assert.ok(result.terminals.every((value) => Math.abs(value - 100) < 1e-9));
  });

  it("repeats a seeded xorshift step", () => {
    assert.equal(new XorShift32(1).nextU32(), 270369);
    const first = monteCarloTerminals({
      spot: 50,
      mu: 0.1,
      sigma: 0.2,
      years: 1,
      steps: 3,
      paths: 4,
      seed: 9,
    });
    const second = monteCarloTerminals({
      spot: 50,
      mu: 0.1,
      sigma: 0.2,
      years: 1,
      steps: 3,
      paths: 4,
      seed: 9,
    });
    assert.deepEqual(first.terminals, second.terminals);
  });
});

describe("backtest and risk", () => {
  it("earns the in-market stretch of a rising series", () => {
    const result = backtestMovingAverage([1, 2, 3, 4, 5], 1, 2, 12);
    assert.equal(result.trades, 1);
    assert.ok(Math.abs(result.totalReturn - 2 / 3) < 1e-12);
    assert.equal(result.maxDrawdown, 0);
    assert.equal(result.winRate, 1);
  });

  it("reads the left tail as a loss", () => {
    const returns = [-0.04, -0.01, 0.02, 0.03];
    assert.equal(expectedShortfall(returns, 0.5), -0.025);
    const report = riskReport(returns, 0.05, 12);
    assert.ok(report.historicalVar > 0);
    assert.ok(report.cvar >= report.historicalVar - 1e-12);
    assert.ok(Math.abs(returnsFromPrices([100, 110, 99])[0]! - 0.1) < 1e-12);
    assert.ok(Math.abs(returnsFromPrices([100, 110, 99])[1]! + 0.1) < 1e-12);
    assert.equal(sharpeRatio([0.01, 0.01, 0.01], 12), 0);
  });

  it("inverts a 2×2 matrix and prices a portfolio", () => {
    const inverse = invertMatrix([
      [4, 2],
      [2, 3],
    ]);
    assert.ok(Math.abs(inverse[0]![0]! - 0.375) < 1e-12);
    assert.ok(Math.abs(inverse[0]![1]! + 0.25) < 1e-12);
    assert.ok(Math.abs(inverse[1]![1]! - 0.5) < 1e-12);
    const series = [
      [0.02, -0.01, 0.03],
      [0.01, 0.02, -0.01],
    ];
    const covariance = covarianceMatrix(series);
    assert.ok(covariance[0]![0]! > 0);
    const portfolio = analyzePortfolio(series, [0.25, 0.75]);
    const expected =
      0.25 * ((0.02 - 0.01 + 0.03) / 3) + 0.75 * ((0.01 + 0.02 - 0.01) / 3);
    assert.ok(Math.abs(portfolio.expectedReturn - expected) < 1e-12);
    assert.ok(portfolio.variance > 0);
    assert.ok(
      Math.abs(portfolio.minimumVarianceWeights[0]! + portfolio.minimumVarianceWeights[1]! - 1) <
        1e-9,
    );
    assert.equal(percentile([1, 2, 3, 4], 0.5), 2.5);
    assert.ok(Math.abs(invNorm(0.05) + 1.6448536269514722) < 1e-6);
  });
});
