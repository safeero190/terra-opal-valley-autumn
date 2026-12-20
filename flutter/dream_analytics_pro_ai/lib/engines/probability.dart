import 'dart:math' as math;

import 'math.dart';

double binomialPmf(int n, int k, double p) {
  if (n < 0 || k < 0 || k > n || p < 0 || p > 1) return 0;
  return combinations(n, k) * math.pow(p, k).toDouble() * math.pow(1 - p, n - k).toDouble();
}

double binomialCdf(int n, int k, double p) {
  if (n < 0) return 0;
  final last = math.min(n, math.max(0, k));
  var sum = 0.0;
  for (var i = 0; i <= last; i++) {
    sum += binomialPmf(n, i, p);
  }
  return sum;
}

class BayesResult {
  const BayesResult({required this.evidence, required this.posterior});
  final double evidence;
  final double posterior;
}

BayesResult bayes(double prior, double likelihood, double falsePositive) {
  final evidence = likelihood * prior + falsePositive * (1 - prior);
  final posterior = evidence == 0 ? 0.0 : (likelihood * prior) / evidence;
  return BayesResult(evidence: evidence, posterior: posterior);
}

double independentIntersection(double a, double b) => a * b;

double unionProb(double a, double b, double intersection) => a + b - intersection;

double conditional(double intersection, double condition) {
  if (condition == 0) return 0;
  return intersection / condition;
}
