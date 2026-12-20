export class EngineError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EngineError";
  }
}

export function mean(values: number[]): number {
  if (values.length === 0) throw new EngineError("السلسلة فارغة");
  let sum = 0;
  for (const value of values) sum += value;
  return sum / values.length;
}

export function sampleVariance(values: number[]): number {
  if (values.length < 2) throw new EngineError("يلزم رصدان على الأقل للتباين");
  const center = mean(values);
  let sum = 0;
  for (const value of values) {
    const delta = value - center;
    sum += delta * delta;
  }
  return sum / (values.length - 1);
}

export function sampleStdev(values: number[]): number {
  return Math.sqrt(sampleVariance(values));
}

/** Linear percentile, p in [0, 1]. */
export function percentile(values: number[], p: number): number {
  if (values.length === 0) throw new EngineError("السلسلة فارغة");
  const xs = [...values].sort((a, b) => a - b);
  if (xs.length === 1) return xs[0]!;
  const clamped = Math.min(1, Math.max(0, p));
  const index = clamped * (xs.length - 1);
  const low = Math.floor(index);
  const high = Math.ceil(index);
  if (low === high) return xs[low]!;
  const weight = index - low;
  return xs[low]! * (1 - weight) + xs[high]! * weight;
}

export function combinations(n: number, k: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || k > n) return 0;
  const take = Math.min(k, n - k);
  let result = 1;
  for (let i = 0; i < take; i++) result = (result * (n - i)) / (i + 1);
  return result;
}

/** Abramowitz & Stegun 7.1.26, max error about 1.5e-7. */
export function erf(x: number): number {
  if (x === 0) return 0;
  const sign = x < 0 ? -1 : 1;
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  const abs = Math.abs(x);
  const t = 1 / (1 + p * abs);
  const y = 1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-abs * abs);
  return sign * y;
}

export function normalCdf(x: number, mu = 0, sigma = 1): number {
  if (!(sigma > 0)) return x >= mu ? 1 : 0;
  return 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
}

export function normalPdf(x: number, mu = 0, sigma = 1): number {
  if (!(sigma > 0)) return 0;
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

/** Acklam's rational approximation of the standard normal quantile. */
export function invNorm(p: number): number {
  if (p <= 0 || p >= 1 || !Number.isFinite(p)) {
    throw new EngineError("الاحتمال يجب أن يكون بين صفر وواحد");
  }
  const a = [
    -3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2,
    -3.066479806614716e1, 2.506628277459239,
  ];
  const b = [
    -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1,
    -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3, -3.223964580411385e-1, -2.400758277161838, -2.549732539343734,
    4.374664141464968, 2.938163982698783,
  ];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const plow = 0.02425;
  const phigh = 1 - plow;
  let q: number;
  if (p < plow) {
    q = Math.sqrt(-2 * Math.log(p));
    return (
      (((((c[0]! * q + c[1]!) * q + c[2]!) * q + c[3]!) * q + c[4]!) * q + c[5]!) /
      ((((d[0]! * q + d[1]!) * q + d[2]!) * q + d[3]!) * q + 1)
    );
  }
  if (p > phigh) {
    q = Math.sqrt(-2 * Math.log(1 - p));
    return (
      -(
        (((((c[0]! * q + c[1]!) * q + c[2]!) * q + c[3]!) * q + c[4]!) * q + c[5]!) /
        ((((d[0]! * q + d[1]!) * q + d[2]!) * q + d[3]!) * q + 1)
      )
    );
  }
  q = p - 0.5;
  const r = q * q;
  return (
    ((((((a[0]! * r + a[1]!) * r + a[2]!) * r + a[3]!) * r + a[4]!) * r + a[5]!) * q) /
    (((((b[0]! * r + b[1]!) * r + b[2]!) * r + b[3]!) * r + b[4]!) * r + 1)
  );
}

export function maxDrawdown(equity: number[]): number {
  if (equity.length === 0) throw new EngineError("منحنى رأس المال فارغ");
  let peak = equity[0]!;
  let worst = 0;
  for (const value of equity) {
    if (value > peak) peak = value;
    const drop = peak === 0 ? 0 : (peak - value) / peak;
    if (drop > worst) worst = drop;
  }
  return worst;
}

export function invertMatrix(matrix: number[][]): number[][] {
  const n = matrix.length;
  if (n === 0 || matrix.some((row) => row.length !== n)) {
    throw new EngineError("المصفوفة يجب أن تكون مربعة");
  }
  const augmented = matrix.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    let best = Math.abs(augmented[col]![col]!);
    for (let row = col + 1; row < n; row++) {
      const value = Math.abs(augmented[row]![col]!);
      if (value > best) {
        best = value;
        pivot = row;
      }
    }
    if (best < 1e-12) throw new EngineError("المصفوفة شاذة ولا تُعكس");
    if (pivot !== col) {
      const swap = augmented[col]!;
      augmented[col] = augmented[pivot]!;
      augmented[pivot] = swap;
    }
    const divisor = augmented[col]![col]!;
    for (let j = 0; j < n * 2; j++) augmented[col]![j]! /= divisor;
    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = augmented[row]![col]!;
      if (factor === 0) continue;
      for (let j = 0; j < n * 2; j++) augmented[row]![j]! -= factor * augmented[col]![j]!;
    }
  }
  return augmented.map((row) => row.slice(n));
}

/** Deterministic xorshift32. Same recurrence in the Flutter port. */
export class XorShift32 {
  private state: number;

  constructor(seed: number) {
    const normalized = seed >>> 0;
    this.state = normalized === 0 ? 1 : normalized;
  }

  nextU32(): number {
    let x = this.state >>> 0;
    x ^= (x << 13) >>> 0;
    x ^= x >>> 17;
    x ^= (x << 5) >>> 0;
    this.state = x >>> 0;
    return this.state;
  }

  nextFloat(): number {
    return this.nextU32() / 4294967296;
  }

  nextGaussian(): number {
    let u = this.nextFloat();
    const v = this.nextFloat();
    if (u < 1e-12) u = 1e-12;
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
}
