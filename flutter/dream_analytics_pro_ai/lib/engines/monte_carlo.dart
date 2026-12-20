import 'dart:math' as math;

import 'math.dart';

class HistogramBin {
  const HistogramBin({required this.from, required this.to, required this.count});
  final double from;
  final double to;
  final int count;
}

class MonteCarloResult {
  const MonteCarloResult({
    required this.terminals,
    required this.samplePaths,
    required this.meanTerminal,
    required this.median,
    required this.p5,
    required this.p95,
    required this.probabilityOfLoss,
    required this.histogram,
  });
  final List<double> terminals;
  final List<List<double>> samplePaths;
  final double meanTerminal;
  final double median;
  final double p5;
  final double p95;
  final double probabilityOfLoss;
  final List<HistogramBin> histogram;
}

MonteCarloResult monteCarloTerminals({
  required double spot,
  required double mu,
  required double sigma,
  required double years,
  required int steps,
  required int paths,
  required int seed,
}) {
  if (!(spot > 0)) throw EngineException('السعر الابتدائي يجب أن يكون أكبر من صفر');
  if (!(years > 0) || steps < 1) throw EngineException('المدة وعدد الخطوات غير صالحة');
  if (paths < 1 || paths > 20000) throw EngineException('عدد المسارات بين 1 و 20000');
  if (sigma < 0) throw EngineException('التقلب لا يكون سالبًا');

  final dt = years / steps;
  final rng = XorShift32(seed);
  final terminals = <double>[];
  final sampleCount = math.min(6, paths);
  final samplePaths = List.generate(sampleCount, (_) => <double>[spot]);
  final drift = (mu - 0.5 * sigma * sigma) * dt;
  final shock = sigma * math.sqrt(dt);

  for (var path = 0; path < paths; path++) {
    var price = spot;
    for (var step = 0; step < steps; step++) {
      final z = sigma == 0 ? 0.0 : rng.nextGaussian();
      price *= math.exp(drift + shock * z);
      if (path < sampleCount) samplePaths[path].add(price);
    }
    terminals.add(price);
  }

  final losses = terminals.where((value) => value < spot).length;
  return MonteCarloResult(
    terminals: terminals,
    samplePaths: samplePaths,
    meanTerminal: mean(terminals),
    median: percentile(terminals, 0.5),
    p5: percentile(terminals, 0.05),
    p95: percentile(terminals, 0.95),
    probabilityOfLoss: losses / terminals.length,
    histogram: _histogram(terminals, 12),
  );
}

List<HistogramBin> _histogram(List<double> values, int bins) {
  var low = values.reduce(math.min);
  var high = values.reduce(math.max);
  if (low == high) {
    low -= 1;
    high += 1;
  }
  final width = (high - low) / bins;
  final counts = List<int>.filled(bins, 0);
  for (final value in values) {
    final index = math.min(bins - 1, math.max(0, ((value - low) / width).floor()));
    counts[index] += 1;
  }
  return [
    for (var index = 0; index < bins; index++)
      HistogramBin(from: low + index * width, to: low + (index + 1) * width, count: counts[index]),
  ];
}
