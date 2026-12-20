import 'dart:math' as math;

class EngineException implements Exception {
  EngineException(this.message);
  final String message;
  @override
  String toString() => message;
}

double mean(List<double> values) {
  if (values.isEmpty) throw EngineException('السلسلة فارغة');
  var sum = 0.0;
  for (final value in values) {
    sum += value;
  }
  return sum / values.length;
}

double sampleVariance(List<double> values) {
  if (values.length < 2) throw EngineException('يلزم رصدان على الأقل للتباين');
  final center = mean(values);
  var sum = 0.0;
  for (final value in values) {
    final delta = value - center;
    sum += delta * delta;
  }
  return sum / (values.length - 1);
}

double sampleStdev(List<double> values) => math.sqrt(sampleVariance(values));

double percentile(List<double> values, double p) {
  if (values.isEmpty) throw EngineException('السلسلة فارغة');
  final xs = [...values]..sort();
  if (xs.length == 1) return xs.first;
  final clamped = p.clamp(0.0, 1.0);
  final index = clamped * (xs.length - 1);
  final low = index.floor();
  final high = index.ceil();
  if (low == high) return xs[low];
  final weight = index - low;
  return xs[low] * (1 - weight) + xs[high] * weight;
}

double combinations(int n, int k) {
  if (n < 0 || k < 0 || k > n) return 0;
  final take = math.min(k, n - k);
  var result = 1.0;
  for (var i = 0; i < take; i++) {
    result = result * (n - i) / (i + 1);
  }
  return result;
}

double erf(double x) {
  if (x == 0) return 0;
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  final sign = x < 0 ? -1.0 : 1.0;
  final abs = x.abs();
  final t = 1 / (1 + p * abs);
  final y = 1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * math.exp(-abs * abs);
  return sign * y;
}

double normalCdf(double x, [double mu = 0, double sigma = 1]) {
  if (!(sigma > 0)) return x >= mu ? 1 : 0;
  return 0.5 * (1 + erf((x - mu) / (sigma * math.sqrt2)));
}

double normalPdf(double x, [double mu = 0, double sigma = 1]) {
  if (!(sigma > 0)) return 0;
  final z = (x - mu) / sigma;
  return math.exp(-0.5 * z * z) / (sigma * math.sqrt(2 * math.pi));
}

double invNorm(double p) {
  if (p <= 0 || p >= 1) {
    throw EngineException('الاحتمال يجب أن يكون بين صفر وواحد');
  }
  const a = [
    -3.969683028665376e1,
    2.209460984245205e2,
    -2.759285104469687e2,
    1.38357751867269e2,
    -3.066479806614716e1,
    2.506628277459239,
  ];
  const b = [
    -5.447609879822406e1,
    1.615858368580409e2,
    -1.556989798598866e2,
    6.680131188771972e1,
    -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3,
    -3.223964580411385e-1,
    -2.400758277161838,
    -2.549732539343734,
    4.374664141464968,
    2.938163982698783,
  ];
  const d = [
    7.784695709041462e-3,
    3.224671290700398e-1,
    2.445134137142996,
    3.754408661907416,
  ];
  const plow = 0.02425;
  const phigh = 1 - plow;
  if (p < plow) {
    final q = math.sqrt(-2 * math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > phigh) {
    final q = math.sqrt(-2 * math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  final q = p - 0.5;
  final r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

double maxDrawdown(List<double> equity) {
  if (equity.isEmpty) throw EngineException('منحنى رأس المال فارغ');
  var peak = equity.first;
  var worst = 0.0;
  for (final value in equity) {
    if (value > peak) peak = value;
    final drop = peak == 0 ? 0.0 : (peak - value) / peak;
    if (drop > worst) worst = drop;
  }
  return worst;
}

List<List<double>> invertMatrix(List<List<double>> matrix) {
  final n = matrix.length;
  if (n == 0 || matrix.any((row) => row.length != n)) {
    throw EngineException('المصفوفة يجب أن تكون مربعة');
  }
  final augmented = [
    for (var i = 0; i < n; i++)
      [
        ...matrix[i],
        for (var j = 0; j < n; j++) i == j ? 1.0 : 0.0,
      ],
  ];
  for (var col = 0; col < n; col++) {
    var pivot = col;
    var best = augmented[col][col].abs();
    for (var row = col + 1; row < n; row++) {
      final value = augmented[row][col].abs();
      if (value > best) {
        best = value;
        pivot = row;
      }
    }
    if (best < 1e-12) throw EngineException('المصفوفة شاذة ولا تُعكس');
    if (pivot != col) {
      final swap = augmented[col];
      augmented[col] = augmented[pivot];
      augmented[pivot] = swap;
    }
    final divisor = augmented[col][col];
    for (var j = 0; j < n * 2; j++) {
      augmented[col][j] /= divisor;
    }
    for (var row = 0; row < n; row++) {
      if (row == col) continue;
      final factor = augmented[row][col];
      if (factor == 0) continue;
      for (var j = 0; j < n * 2; j++) {
        augmented[row][j] -= factor * augmented[col][j];
      }
    }
  }
  return [for (final row in augmented) row.sublist(n)];
}

class XorShift32 {
  XorShift32(int seed) : state = (seed & 0xFFFFFFFF) == 0 ? 1 : (seed & 0xFFFFFFFF);
  int state;

  int nextU32() {
    var x = state & 0xFFFFFFFF;
    x = (x ^ ((x << 13) & 0xFFFFFFFF)) & 0xFFFFFFFF;
    x = (x ^ (x >> 17)) & 0xFFFFFFFF;
    x = (x ^ ((x << 5) & 0xFFFFFFFF)) & 0xFFFFFFFF;
    state = x;
    return x;
  }

  double nextFloat() => nextU32() / 4294967296.0;

  double nextGaussian() {
    var u = nextFloat();
    final v = nextFloat();
    if (u < 1e-12) u = 1e-12;
    return math.sqrt(-2 * math.log(u)) * math.cos(2 * math.pi * v);
  }
}
