import 'dart:math' as math;

import 'math.dart';

class Outcome {
  const Outcome({required this.label, required this.probability, required this.payoff});
  final String label;
  final double probability;
  final double payoff;

  Outcome copy({String? label, double? probability, double? payoff}) => Outcome(
        label: label ?? this.label,
        probability: probability ?? this.probability,
        payoff: payoff ?? this.payoff,
      );
}

class ExpectedValueResult {
  const ExpectedValueResult({
    required this.expected,
    required this.variance,
    required this.stdev,
    required this.normalized,
    required this.outcomes,
  });
  final double expected;
  final double variance;
  final double stdev;
  final bool normalized;
  final List<Outcome> outcomes;
}

ExpectedValueResult expectedValue(List<Outcome> outcomes, {bool normalize = false}) {
  if (outcomes.isEmpty) throw EngineException('أضف ناتجًا واحدًا على الأقل');
  final weight = outcomes.fold<double>(0, (sum, outcome) => sum + outcome.probability);
  if (!(weight > 0)) throw EngineException('مجموع الاحتمالات يجب أن يكون أكبر من صفر');
  final off = (weight - 1).abs() > 1e-6;
  if (off && !normalize) throw EngineException('مجموع الاحتمالات يجب أن يساوي 1');
  final scaled = [
    for (final outcome in outcomes)
      outcome.copy(probability: off ? outcome.probability / weight : outcome.probability),
  ];
  final expected = scaled.fold<double>(0, (sum, outcome) => sum + outcome.probability * outcome.payoff);
  final variance = scaled.fold<double>(0, (sum, outcome) {
    final delta = outcome.payoff - expected;
    return sum + outcome.probability * delta * delta;
  });
  return ExpectedValueResult(
    expected: expected,
    variance: variance,
    stdev: math.sqrt(variance),
    normalized: off,
    outcomes: scaled,
  );
}

