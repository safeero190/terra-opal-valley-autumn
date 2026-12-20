import 'dart:math' as math;

import 'math.dart';

class PortfolioResult {
  const PortfolioResult({
    required this.means,
    required this.covariance,
    required this.correlation,
    required this.expectedReturn,
    required this.variance,
    required this.volatility,
    required this.minimumVarianceWeights,
  });
  final List<double> means;
  final List<List<double>> covariance;
  final List<List<double>> correlation;
  final double expectedReturn;
  final double variance;
  final double volatility;
  final List<double> minimumVarianceWeights;
}

List<List<double>> covarianceMatrix(List<List<double>> series) {
  final assets = series.length;
  if (assets == 0) throw EngineException('لا توجد أصول');
  final length = series.first.length;
  if (length < 2) throw EngineException('يلزم رصدان على الأقل لكل أصل');
  if (series.any((row) => row.length != length)) {
    throw EngineException('سلاسل العوائد يجب أن تتساوى في الطول');
  }
  final centers = [for (final row in series) mean(row)];
  final matrix = List.generate(assets, (_) => List<double>.filled(assets, 0));
  for (var i = 0; i < assets; i++) {
    for (var j = i; j < assets; j++) {
      var sum = 0.0;
      for (var t = 0; t < length; t++) {
        sum += (series[i][t] - centers[i]) * (series[j][t] - centers[j]);
      }
      final value = sum / (length - 1);
      matrix[i][j] = value;
      matrix[j][i] = value;
    }
  }
  return matrix;
}

List<List<double>> correlationMatrix(List<List<double>> covariance) {
  final n = covariance.length;
  return [
    for (var i = 0; i < n; i++)
      [
        for (var j = 0; j < n; j++)
          () {
            final scale = math.sqrt(covariance[i][i] * covariance[j][j]);
            if (scale == 0) return i == j ? 1.0 : 0.0;
            return covariance[i][j] / scale;
          }(),
      ],
  ];
}

double portfolioVariance(List<double> weights, List<List<double>> covariance) {
  var variance = 0.0;
  for (var i = 0; i < weights.length; i++) {
    for (var j = 0; j < weights.length; j++) {
      variance += weights[i] * covariance[i][j] * weights[j];
    }
  }
  return variance;
}

List<double> minimumVarianceWeights(List<List<double>> covariance) {
  final inverse = invertMatrix(covariance);
  final exposure = [for (final row in inverse) row.fold<double>(0, (sum, value) => sum + value)];
  final total = exposure.fold<double>(0, (sum, value) => sum + value);
  if (total.abs() < 1e-12) throw EngineException('لا يوجد حل لأقل تباين');
  return [for (final value in exposure) value / total];
}

PortfolioResult analyzePortfolio(List<List<double>> series, List<double> weights) {
  if (series.length != weights.length) throw EngineException('عدد الأوزان لا يطابق الأصول');
  final covariance = covarianceMatrix(series);
  final means = [for (final row in series) mean(row)];
  final variance = portfolioVariance(weights, covariance);
  var expected = 0.0;
  for (var i = 0; i < weights.length; i++) {
    expected += weights[i] * means[i];
  }
  return PortfolioResult(
    means: means,
    covariance: covariance,
    correlation: correlationMatrix(covariance),
    expectedReturn: expected,
    variance: variance,
    volatility: math.sqrt(math.max(0, variance)),
    minimumVarianceWeights: minimumVarianceWeights(covariance),
  );
}
