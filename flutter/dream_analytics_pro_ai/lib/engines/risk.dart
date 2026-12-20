import 'dart:math' as math;

import 'math.dart';

class RiskResult {
  const RiskResult({
    required this.meanReturn,
    required this.stdev,
    required this.annualizedVolatility,
    required this.sharpe,
    required this.sortino,
    required this.historicalVar,
    required this.parametricVar,
    required this.cvar,
    required this.maxDrawdown,
  });
  final double meanReturn;
  final double stdev;
  final double annualizedVolatility;
  final double sharpe;
  final double sortino;
  final double historicalVar;
  final double parametricVar;
  final double cvar;
  final double maxDrawdown;
}

List<double> returnsFromPrices(List<double> prices) {
  final out = <double>[];
  for (var i = 1; i < prices.length; i++) {
    final previous = prices[i - 1];
    out.add(previous == 0 ? 0 : prices[i] / previous - 1);
  }
  return out;
}

List<double> equityFromReturns(List<double> returns, [double start = 1]) {
  final curve = <double>[start];
  for (final value in returns) {
    curve.add(curve.last * (1 + value));
  }
  return curve;
}

double expectedShortfall(List<double> returns, double alpha) {
  final ordered = [...returns]..sort();
  final count = math.max(1, (alpha * ordered.length).ceil());
  return mean(ordered.sublist(0, count));
}

double sharpeRatio(List<double> returns, double periodsPerYear, [double riskFreePerPeriod = 0]) {
  if (returns.length < 2) return 0;
  final excess = mean(returns) - riskFreePerPeriod;
  final sigma = sampleStdev(returns);
  if (sigma == 0) return 0;
  return (excess / sigma) * math.sqrt(periodsPerYear);
}

double sortinoRatio(List<double> returns, double periodsPerYear, [double riskFreePerPeriod = 0]) {
  if (returns.length < 2) return 0;
  final excess = mean(returns) - riskFreePerPeriod;
  var sum = 0.0;
  for (final value in returns) {
    final downside = math.min(0, value - riskFreePerPeriod);
    sum += downside * downside;
  }
  final downsideDeviation = math.sqrt(sum / (returns.length - 1));
  if (downsideDeviation == 0) return 0;
  return (excess / downsideDeviation) * math.sqrt(periodsPerYear);
}

RiskResult riskReport(List<double> returns, {double alpha = 0.05, double periodsPerYear = 12}) {
  final mu = mean(returns);
  final sigma = returns.length < 2 ? 0.0 : sampleStdev(returns);
  final historical = percentile(returns, alpha);
  final parametric = mu + invNorm(alpha) * sigma;
  final shortfall = expectedShortfall(returns, alpha);
  return RiskResult(
    meanReturn: mu,
    stdev: sigma,
    annualizedVolatility: sigma * math.sqrt(periodsPerYear),
    sharpe: sharpeRatio(returns, periodsPerYear),
    sortino: sortinoRatio(returns, periodsPerYear),
    historicalVar: math.max(0, -historical),
    parametricVar: math.max(0, -parametric),
    cvar: math.max(0, -shortfall),
    maxDrawdown: maxDrawdown(equityFromReturns(returns)),
  );
}
