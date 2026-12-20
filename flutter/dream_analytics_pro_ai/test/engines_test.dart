import 'package:dream_analytics_pro_ai/engines/backtest.dart';
import 'package:dream_analytics_pro_ai/engines/expected_value.dart';
import 'package:dream_analytics_pro_ai/engines/kelly.dart';
import 'package:dream_analytics_pro_ai/engines/math.dart';
import 'package:dream_analytics_pro_ai/engines/monte_carlo.dart';
import 'package:dream_analytics_pro_ai/engines/portfolio.dart';
import 'package:dream_analytics_pro_ai/engines/probability.dart';
import 'package:dream_analytics_pro_ai/engines/risk.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('Bayes and a fair binomial point', () {
    final belief = bayes(0.5, 0.9, 0.1);
    expect(belief.evidence, 0.5);
    expect(belief.posterior, closeTo(0.9, 1e-12));
    expect(combinations(5, 2), 10);
    expect(binomialPmf(5, 2, 0.5), closeTo(10 / 32, 1e-12));
    expect(normalCdf(0), closeTo(0.5, 1e-6));
    expect(erf(0), 0);
    expect(unionProb(0.3, 0.4, 0.12), closeTo(0.58, 1e-12));
  });

  test('expected value of a two-outcome payoff', () {
    final result = expectedValue(const [
      Outcome(label: 'up', probability: 0.5, payoff: 10),
      Outcome(label: 'down', probability: 0.5, payoff: -4),
    ]);
    expect(result.expected, 3);
    expect(result.variance, 49);
    expect(result.stdev, 7);
  });

  test('binary Kelly matches the growth search', () {
    expect(binaryKelly(0.6, 1), closeTo(0.2, 1e-12));
    final searched = kellyFromOutcomes(const [
      WeightedPayoff(probability: 0.6, payoff: 1),
      WeightedPayoff(probability: 0.4, payoff: -1),
    ]);
    expect(searched, closeTo(0.2, 1e-4));
    expect(logGrowth(0.6, 1, 0.2) > logGrowth(0.6, 1, 0.5), isTrue);
    expect(continuousKelly(0.08, 0.04), 2);
  });

  test('zero-volatility Monte Carlo stays at the spot', () {
    final result = monteCarloTerminals(spot: 100, mu: 0, sigma: 0, years: 1, steps: 4, paths: 5, seed: 1);
    expect(result.terminals.every((value) => (value - 100).abs() < 1e-9), isTrue);
    expect(XorShift32(1).nextU32(), 270369);
  });

  test('rising series backtest earns two thirds after the cross', () {
    final result = backtestMovingAverage([1, 2, 3, 4, 5], 1, 2);
    expect(result.trades, 1);
    expect(result.totalReturn, closeTo(2 / 3, 1e-12));
    expect(result.maxDrawdown, 0);
    expect(result.winRate, 1);
  });

  test('left tail and portfolio inverse', () {
    expect(expectedShortfall([-0.04, -0.01, 0.02, 0.03], 0.5), -0.025);
    final report = riskReport([-0.04, -0.01, 0.02, 0.03]);
    expect(report.historicalVar, greaterThan(0));
    expect(report.cvar + 1e-12, greaterThanOrEqualTo(report.historicalVar));
    expect(sharpeRatio([0.01, 0.01, 0.01], 12), 0);
    final inverse = invertMatrix(const [
      [4, 2],
      [2, 3],
    ]);
    expect(inverse[0][0], closeTo(0.375, 1e-12));
    expect(inverse[0][1], closeTo(-0.25, 1e-12));
    expect(inverse[1][1], closeTo(0.5, 1e-12));
    final portfolio = analyzePortfolio(const [
      [0.02, -0.01, 0.03],
      [0.01, 0.02, -0.01],
    ], const [0.25, 0.75]);
    expect(
      portfolio.expectedReturn,
      closeTo(0.25 * ((0.02 - 0.01 + 0.03) / 3) + 0.75 * ((0.01 + 0.02 - 0.01) / 3), 1e-12),
    );
    expect(portfolio.variance, greaterThan(0));
    expect(
      portfolio.minimumVarianceWeights[0] + portfolio.minimumVarianceWeights[1],
      closeTo(1, 1e-9),
    );
    expect(percentile([1, 2, 3, 4], 0.5), 2.5);
    expect(invNorm(0.05), closeTo(-1.6448536269514722, 1e-6));
  });
}
