import 'dart:math' as math;

import 'math.dart';

class KellyBinary {
  const KellyBinary({
    required this.full,
    required this.used,
    required this.stake,
    required this.growth,
    required this.hasEdge,
  });
  final double full;
  final double used;
  final double stake;
  final double growth;
  final bool hasEdge;
}

double binaryKelly(double probability, double netOdds) {
  if (probability < 0 || probability > 1) throw EngineException('الاحتمال بين 0 و 1');
  if (!(netOdds > 0)) throw EngineException('العائد الصافي يجب أن يكون أكبر من صفر');
  final loss = 1 - probability;
  return (netOdds * probability - loss) / netOdds;
}

double logGrowth(double probability, double netOdds, double fraction) {
  if (fraction < 0 || fraction >= 1) return double.negativeInfinity;
  final winWealth = 1 + netOdds * fraction;
  final loseWealth = 1 - fraction;
  if (winWealth <= 0 || loseWealth <= 0) return double.negativeInfinity;
  return probability * math.log(winWealth) + (1 - probability) * math.log(loseWealth);
}

KellyBinary fractionalKelly({
  required double probability,
  required double netOdds,
  required double fractionOfKelly,
  required double bankroll,
}) {
  final full = binaryKelly(probability, netOdds);
  final hasEdge = full > 0;
  final used = math.min(0.999, math.max(0, full) * math.max(0, fractionOfKelly));
  return KellyBinary(
    full: full,
    used: used,
    stake: bankroll * used,
    growth: hasEdge || used == 0 ? logGrowth(probability, netOdds, used) : 0,
    hasEdge: hasEdge,
  );
}

double continuousKelly(double excessReturn, double variance) {
  if (!(variance > 0)) return excessReturn > 0 ? double.infinity : 0;
  return excessReturn / variance;
}

class WeightedPayoff {
  const WeightedPayoff({required this.probability, required this.payoff});
  final double probability;
  final double payoff;
}

double kellyFromOutcomes(List<WeightedPayoff> outcomes) {
  if (outcomes.isEmpty) throw EngineException('لا توجد نواتج');
  final weight = outcomes.fold<double>(0, (sum, outcome) => sum + outcome.probability);
  if (!(weight > 0)) throw EngineException('مجموع الاحتمالات يجب أن يكون أكبر من صفر');
  final scaled = [
    for (final outcome in outcomes)
      WeightedPayoff(probability: outcome.probability / weight, payoff: outcome.payoff),
  ];
  final worst = scaled.map((outcome) => outcome.payoff).reduce(math.min);
  final high = worst < 0 ? math.min(0.999, -0.999 / worst) : 0.999;

  double growth(double fraction) {
    var value = 0.0;
    for (final outcome in scaled) {
      final wealth = 1 + fraction * outcome.payoff;
      if (wealth <= 0) return double.negativeInfinity;
      value += outcome.probability * math.log(wealth);
    }
    return value;
  }

  var left = 0.0;
  var right = high;
  final phi = (math.sqrt(5) - 1) / 2;
  var x1 = right - phi * (right - left);
  var x2 = left + phi * (right - left);
  var g1 = growth(x1);
  var g2 = growth(x2);
  for (var i = 0; i < 80; i++) {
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
