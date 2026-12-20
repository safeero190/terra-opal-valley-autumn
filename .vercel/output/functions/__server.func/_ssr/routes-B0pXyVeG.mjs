import { i as __toESM } from "../_runtime.mjs";
import { Wt as require_react, y as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Scale, c as ChartLine, i as Shield, n as Target, o as Grid3x3, r as Sigma, s as Dices } from "../_libs/lucide-react.mjs";
import { a as Line, c as ResponsiveContainer, i as XAxis, l as Tooltip, n as LineChart, o as CartesianGrid, r as YAxis, s as Bar, t as BarChart, u as Legend } from "../_libs/recharts+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-B0pXyVeG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var EngineError = class extends Error {
	constructor(message) {
		super(message);
		this.name = "EngineError";
	}
};
function mean(values) {
	if (values.length === 0) throw new EngineError("السلسلة فارغة");
	let sum = 0;
	for (const value of values) sum += value;
	return sum / values.length;
}
function sampleVariance(values) {
	if (values.length < 2) throw new EngineError("يلزم رصدان على الأقل للتباين");
	const center = mean(values);
	let sum = 0;
	for (const value of values) {
		const delta = value - center;
		sum += delta * delta;
	}
	return sum / (values.length - 1);
}
function sampleStdev(values) {
	return Math.sqrt(sampleVariance(values));
}
/** Linear percentile, p in [0, 1]. */
function percentile(values, p) {
	if (values.length === 0) throw new EngineError("السلسلة فارغة");
	const xs = [...values].sort((a, b) => a - b);
	if (xs.length === 1) return xs[0];
	const index = Math.min(1, Math.max(0, p)) * (xs.length - 1);
	const low = Math.floor(index);
	const high = Math.ceil(index);
	if (low === high) return xs[low];
	const weight = index - low;
	return xs[low] * (1 - weight) + xs[high] * weight;
}
function combinations(n, k) {
	if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || k > n) return 0;
	const take = Math.min(k, n - k);
	let result = 1;
	for (let i = 0; i < take; i++) result = result * (n - i) / (i + 1);
	return result;
}
/** Abramowitz & Stegun 7.1.26, max error about 1.5e-7. */
function erf(x) {
	if (x === 0) return 0;
	const sign = x < 0 ? -1 : 1;
	const a1 = .254829592;
	const a2 = -.284496736;
	const a3 = 1.421413741;
	const a4 = -1.453152027;
	const a5 = 1.061405429;
	const p = .3275911;
	const abs = Math.abs(x);
	const t = 1 / (1 + p * abs);
	return sign * (1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-abs * abs));
}
function normalCdf(x, mu = 0, sigma = 1) {
	if (!(sigma > 0)) return x >= mu ? 1 : 0;
	return .5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
}
/** Acklam's rational approximation of the standard normal quantile. */
function invNorm(p) {
	if (p <= 0 || p >= 1 || !Number.isFinite(p)) throw new EngineError("الاحتمال يجب أن يكون بين صفر وواحد");
	const a = [
		-39.69683028665376,
		220.9460984245205,
		-275.9285104469687,
		138.357751867269,
		-30.66479806614716,
		2.506628277459239
	];
	const b = [
		-54.47609879822406,
		161.5858368580409,
		-155.6989798598866,
		66.80131188771972,
		-13.28068155288572
	];
	const c = [
		-.007784894002430293,
		-.3223964580411385,
		-2.400758277161838,
		-2.549732539343734,
		4.374664141464968,
		2.938163982698783
	];
	const d = [
		.007784695709041462,
		.3224671290700398,
		2.445134137142996,
		3.754408661907416
	];
	const plow = .02425;
	const phigh = .97575;
	let q;
	if (p < plow) {
		q = Math.sqrt(-2 * Math.log(p));
		return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
	}
	if (p > phigh) {
		q = Math.sqrt(-2 * Math.log(1 - p));
		return -((((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1));
	}
	q = p - .5;
	const r = q * q;
	return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
function maxDrawdown(equity) {
	if (equity.length === 0) throw new EngineError("منحنى رأس المال فارغ");
	let peak = equity[0];
	let worst = 0;
	for (const value of equity) {
		if (value > peak) peak = value;
		const drop = peak === 0 ? 0 : (peak - value) / peak;
		if (drop > worst) worst = drop;
	}
	return worst;
}
function invertMatrix(matrix) {
	const n = matrix.length;
	if (n === 0 || matrix.some((row) => row.length !== n)) throw new EngineError("المصفوفة يجب أن تكون مربعة");
	const augmented = matrix.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => i === j ? 1 : 0)]);
	for (let col = 0; col < n; col++) {
		let pivot = col;
		let best = Math.abs(augmented[col][col]);
		for (let row = col + 1; row < n; row++) {
			const value = Math.abs(augmented[row][col]);
			if (value > best) {
				best = value;
				pivot = row;
			}
		}
		if (best < 1e-12) throw new EngineError("المصفوفة شاذة ولا تُعكس");
		if (pivot !== col) {
			const swap = augmented[col];
			augmented[col] = augmented[pivot];
			augmented[pivot] = swap;
		}
		const divisor = augmented[col][col];
		for (let j = 0; j < n * 2; j++) augmented[col][j] /= divisor;
		for (let row = 0; row < n; row++) {
			if (row === col) continue;
			const factor = augmented[row][col];
			if (factor === 0) continue;
			for (let j = 0; j < n * 2; j++) augmented[row][j] -= factor * augmented[col][j];
		}
	}
	return augmented.map((row) => row.slice(n));
}
/** Deterministic xorshift32. Same recurrence in the Flutter port. */
var XorShift32 = class {
	state;
	constructor(seed) {
		const normalized = seed >>> 0;
		this.state = normalized === 0 ? 1 : normalized;
	}
	nextU32() {
		let x = this.state >>> 0;
		x ^= x << 13 >>> 0;
		x ^= x >>> 17;
		x ^= x << 5 >>> 0;
		this.state = x >>> 0;
		return this.state;
	}
	nextFloat() {
		return this.nextU32() / 4294967296;
	}
	nextGaussian() {
		let u = this.nextFloat();
		const v = this.nextFloat();
		if (u < 1e-12) u = 1e-12;
		return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
	}
};
function returnsFromPrices(prices) {
	const out = [];
	for (let i = 1; i < prices.length; i++) {
		const previous = prices[i - 1];
		out.push(previous === 0 ? 0 : prices[i] / previous - 1);
	}
	return out;
}
function equityFromReturns(returns, start = 1) {
	const curve = [start];
	for (const value of returns) curve.push(curve[curve.length - 1] * (1 + value));
	return curve;
}
/** Historical CVaR as the mean of the worst ceil(alpha * n) returns. */
function expectedShortfall(returns, alpha) {
	const ordered = [...returns].sort((a, b) => a - b);
	const count = Math.max(1, Math.ceil(alpha * ordered.length));
	return mean(ordered.slice(0, count));
}
function sharpeRatio(returns, periodsPerYear, riskFreePerPeriod = 0) {
	if (returns.length < 2) return 0;
	const excess = mean(returns) - riskFreePerPeriod;
	const sigma = sampleStdev(returns);
	if (sigma === 0) return 0;
	return excess / sigma * Math.sqrt(periodsPerYear);
}
function sortinoRatio(returns, periodsPerYear, riskFreePerPeriod = 0) {
	if (returns.length < 2) return 0;
	const excess = mean(returns) - riskFreePerPeriod;
	let sum = 0;
	for (const value of returns) {
		const downside = Math.min(0, value - riskFreePerPeriod);
		sum += downside * downside;
	}
	const downsideDeviation = Math.sqrt(sum / (returns.length - 1));
	if (downsideDeviation === 0) return 0;
	return excess / downsideDeviation * Math.sqrt(periodsPerYear);
}
/** Losses are positive numbers. VaR/CVaR use the left tail at `alpha`. */
function riskReport(returns, alpha = .05, periodsPerYear = 12) {
	const mu = mean(returns);
	const sigma = returns.length < 2 ? 0 : sampleStdev(returns);
	const historical = percentile(returns, alpha);
	const parametric = mu + invNorm(alpha) * sigma;
	const shortfall = expectedShortfall(returns, alpha);
	return {
		mean: mu,
		stdev: sigma,
		annualizedVolatility: sigma * Math.sqrt(periodsPerYear),
		sharpe: sharpeRatio(returns, periodsPerYear),
		sortino: sortinoRatio(returns, periodsPerYear),
		historicalVar: Math.max(0, -historical),
		parametricVar: Math.max(0, -parametric),
		cvar: Math.max(0, -shortfall),
		maxDrawdown: maxDrawdown(equityFromReturns(returns))
	};
}
function windowMean(prices, end, window) {
	if (end + 1 < window || window < 1) return null;
	let sum = 0;
	for (let i = end - window + 1; i <= end; i++) sum += prices[i];
	return sum / window;
}
/**
* Long-only moving-average cross. The signal at the close of t-1
* earns the return from t-1 to t, so the test does not look ahead.
*/
function backtestMovingAverage(prices, fast, slow, periodsPerYear = 12) {
	const equity = [1];
	const buyHold = [1];
	const strategyReturns = [];
	let previous = 0;
	let trades = 0;
	let wins = 0;
	let periodsInMarket = 0;
	for (let t = 1; t < prices.length; t++) {
		const previousPrice = prices[t - 1];
		const change = previousPrice === 0 ? 0 : prices[t] / previousPrice - 1;
		const fastMean = windowMean(prices, t - 1, fast);
		const slowMean = windowMean(prices, t - 1, slow);
		const position = fastMean != null && slowMean != null && fastMean > slowMean ? 1 : 0;
		if (previous === 0 && position === 1) trades += 1;
		if (previous === 1) {
			periodsInMarket += 1;
			if (change > 0) wins += 1;
		}
		const earned = previous * change;
		strategyReturns.push(earned);
		equity.push(equity[equity.length - 1] * (1 + earned));
		buyHold.push(buyHold[buyHold.length - 1] * (1 + change));
		previous = position;
	}
	return {
		equity,
		buyHold,
		totalReturn: equity[equity.length - 1] - 1,
		buyHoldReturn: buyHold[buyHold.length - 1] - 1,
		maxDrawdown: maxDrawdown(equity),
		sharpe: sharpeRatio(strategyReturns, periodsPerYear),
		winRate: periodsInMarket === 0 ? 0 : wins / periodsInMarket,
		trades,
		periodsInMarket
	};
}
function expectedValue(outcomes, normalize = false) {
	if (outcomes.length === 0) throw new EngineError("أضف ناتجًا واحدًا على الأقل");
	const weight = outcomes.reduce((sum, outcome) => sum + outcome.probability, 0);
	if (!(weight > 0)) throw new EngineError("مجموع الاحتمالات يجب أن يكون أكبر من صفر");
	const off = Math.abs(weight - 1) > 1e-6;
	if (off && !normalize) throw new EngineError("مجموع الاحتمالات يجب أن يساوي 1");
	const scaled = outcomes.map((outcome) => ({
		...outcome,
		probability: off ? outcome.probability / weight : outcome.probability
	}));
	const expected = scaled.reduce((sum, outcome) => sum + outcome.probability * outcome.payoff, 0);
	const variance = scaled.reduce((sum, outcome) => {
		const delta = outcome.payoff - expected;
		return sum + outcome.probability * delta * delta;
	}, 0);
	return {
		expected,
		variance,
		stdev: Math.sqrt(variance),
		normalized: off,
		outcomes: scaled
	};
}
/** f* = (b p − q) / b, with b the net odds won per unit staked. */
function binaryKelly(probability, netOdds) {
	if (!(probability >= 0 && probability <= 1)) throw new EngineError("الاحتمال بين 0 و 1");
	if (!(netOdds > 0)) throw new EngineError("العائد الصافي يجب أن يكون أكبر من صفر");
	const loss = 1 - probability;
	return (netOdds * probability - loss) / netOdds;
}
function logGrowth(probability, netOdds, fraction) {
	if (fraction < 0 || fraction >= 1) return Number.NEGATIVE_INFINITY;
	const winWealth = 1 + netOdds * fraction;
	const loseWealth = 1 - fraction;
	if (winWealth <= 0 || loseWealth <= 0) return Number.NEGATIVE_INFINITY;
	return probability * Math.log(winWealth) + (1 - probability) * Math.log(loseWealth);
}
function fractionalKelly(probability, netOdds, fractionOfKelly, bankroll) {
	const full = binaryKelly(probability, netOdds);
	const hasEdge = full > 0;
	const used = Math.min(.999, Math.max(0, full) * Math.max(0, fractionOfKelly));
	return {
		full,
		used,
		stake: bankroll * used,
		growth: hasEdge || used === 0 ? logGrowth(probability, netOdds, used) : 0,
		hasEdge
	};
}
/** Continuous Kelly for a single asset: excess return / variance. */
function continuousKelly(excessReturn, variance) {
	if (!(variance > 0)) return excessReturn > 0 ? Number.POSITIVE_INFINITY : 0;
	return excessReturn / variance;
}
function average(values) {
	let sum = 0;
	for (const value of values) sum += value;
	return sum / values.length;
}
function monteCarloTerminals(input) {
	const { spot, mu, sigma, years, steps, paths, seed } = input;
	if (!(spot > 0)) throw new EngineError("السعر الابتدائي يجب أن يكون أكبر من صفر");
	if (!(years > 0) || !Number.isInteger(steps) || steps < 1) throw new EngineError("المدة وعدد الخطوات غير صالحة");
	if (!Number.isInteger(paths) || paths < 1 || paths > 2e4) throw new EngineError("عدد المسارات بين 1 و 20000");
	if (!(sigma >= 0)) throw new EngineError("التقلب لا يكون سالبًا");
	const dt = years / steps;
	const rng = new XorShift32(seed);
	const terminals = [];
	const sampleCount = Math.min(6, paths);
	const samplePaths = Array.from({ length: sampleCount }, () => [spot]);
	const drift = (mu - .5 * sigma * sigma) * dt;
	const shock = sigma * Math.sqrt(dt);
	for (let path = 0; path < paths; path++) {
		let price = spot;
		for (let step = 0; step < steps; step++) {
			const z = sigma === 0 ? 0 : rng.nextGaussian();
			price *= Math.exp(drift + shock * z);
			if (path < sampleCount) samplePaths[path].push(price);
		}
		terminals.push(price);
	}
	const losses = terminals.filter((value) => value < spot).length;
	return {
		terminals,
		samplePaths,
		mean: average(terminals),
		median: percentile(terminals, .5),
		p5: percentile(terminals, .05),
		p95: percentile(terminals, .95),
		probabilityOfLoss: losses / terminals.length,
		histogram: histogram(terminals, 12)
	};
}
function histogram(values, bins) {
	let low = Math.min(...values);
	let high = Math.max(...values);
	if (low === high) {
		low -= 1;
		high += 1;
	}
	const width = (high - low) / bins;
	const counts = Array.from({ length: bins }, () => 0);
	for (const value of values) {
		const index = Math.min(bins - 1, Math.max(0, Math.floor((value - low) / width)));
		counts[index] += 1;
	}
	return counts.map((count, index) => ({
		from: low + index * width,
		to: low + (index + 1) * width,
		count
	}));
}
function covarianceMatrix(series) {
	const assets = series.length;
	if (assets === 0) throw new EngineError("لا توجد أصول");
	const length = series[0].length;
	if (length < 2) throw new EngineError("يلزم رصدان على الأقل لكل أصل");
	if (series.some((row) => row.length !== length)) throw new EngineError("سلاسل العوائد يجب أن تتساوى في الطول");
	const centers = series.map((row) => mean(row));
	const matrix = Array.from({ length: assets }, () => Array.from({ length: assets }, () => 0));
	for (let i = 0; i < assets; i++) for (let j = i; j < assets; j++) {
		let sum = 0;
		for (let t = 0; t < length; t++) sum += (series[i][t] - centers[i]) * (series[j][t] - centers[j]);
		const value = sum / (length - 1);
		matrix[i][j] = value;
		matrix[j][i] = value;
	}
	return matrix;
}
function correlationMatrix(covariance) {
	const n = covariance.length;
	return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => {
		const scale = Math.sqrt(covariance[i][i] * covariance[j][j]);
		if (scale === 0) return i === j ? 1 : 0;
		return covariance[i][j] / scale;
	}));
}
function portfolioVariance(weights, covariance) {
	let variance = 0;
	for (let i = 0; i < weights.length; i++) for (let j = 0; j < weights.length; j++) variance += weights[i] * covariance[i][j] * weights[j];
	return variance;
}
/** Fully invested minimum-variance weights. Short positions are allowed. */
function minimumVarianceWeights(covariance) {
	const exposure = invertMatrix(covariance).map((row) => row.reduce((sum, value) => sum + value, 0));
	const total = exposure.reduce((sum, value) => sum + value, 0);
	if (Math.abs(total) < 1e-12) throw new EngineError("لا يوجد حل لأقل تباين");
	return exposure.map((value) => value / total);
}
function analyzePortfolio(series, weights) {
	if (series.length !== weights.length) throw new EngineError("عدد الأوزان لا يطابق الأصول");
	const covariance = covarianceMatrix(series);
	const means = series.map((row) => mean(row));
	const variance = portfolioVariance(weights, covariance);
	const expectedReturn = weights.reduce((sum, weight, index) => sum + weight * means[index], 0);
	return {
		means,
		covariance,
		correlation: correlationMatrix(covariance),
		expectedReturn,
		variance,
		volatility: Math.sqrt(Math.max(0, variance)),
		minimumVarianceWeights: minimumVarianceWeights(covariance)
	};
}
function binomialPmf(n, k, p) {
	if (!Number.isInteger(n) || n < 0 || !Number.isInteger(k) || k < 0 || k > n) return 0;
	if (!(p >= 0 && p <= 1)) return 0;
	return combinations(n, k) * p ** k * (1 - p) ** (n - k);
}
function binomialCdf(n, k, p) {
	if (!Number.isInteger(n) || n < 0) return 0;
	const last = Math.min(n, Math.max(0, Math.floor(k)));
	let sum = 0;
	for (let i = 0; i <= last; i++) sum += binomialPmf(n, i, p);
	return sum;
}
/** P(H|E) from prior P(H), likelihood P(E|H), and false-positive rate P(E|¬H). */
function bayes(prior, likelihood, falsePositive) {
	const evidence = likelihood * prior + falsePositive * (1 - prior);
	return {
		evidence,
		posterior: evidence === 0 ? 0 : likelihood * prior / evidence
	};
}
function union(a, b, intersection) {
	return a + b - intersection;
}
var samplePrices = [
	100,
	101,
	99,
	102,
	104,
	103,
	107,
	106,
	110,
	108,
	112,
	115,
	113,
	118,
	116,
	121,
	119,
	117,
	122,
	126,
	124,
	128,
	131,
	129,
	133,
	130,
	134,
	138,
	136,
	141,
	139,
	144,
	142,
	147,
	150,
	148
];
var assetNames = [
	"أسهم",
	"سندات",
	"ذهب"
];
/** Monthly simple returns, aligned across the three assets. */
var assetReturns = [
	[
		.04,
		-.02,
		.03,
		.01,
		-.03,
		.05,
		.02,
		-.01,
		.04,
		0,
		.03,
		-.02
	],
	[
		.005,
		.004,
		.006,
		.003,
		.004,
		.005,
		.002,
		.006,
		.004,
		.005,
		.003,
		.004
	],
	[
		.02,
		.03,
		-.01,
		.04,
		.01,
		-.02,
		.03,
		.02,
		-.03,
		.01,
		.04,
		0
	]
];
var labs = [
	{
		id: "probability",
		label: "الاحتمال",
		icon: Sigma
	},
	{
		id: "value",
		label: "القيمة المتوقعة",
		icon: Scale
	},
	{
		id: "monte",
		label: "مونت كارلو",
		icon: Dices
	},
	{
		id: "backtest",
		label: "الاختبار التاريخي",
		icon: ChartLine
	},
	{
		id: "risk",
		label: "المخاطر",
		icon: Shield
	},
	{
		id: "kelly",
		label: "كيلي",
		icon: Target
	},
	{
		id: "portfolio",
		label: "المحفظة",
		icon: Grid3x3
	}
];
function fmt(value, digits = 4) {
	if (!Number.isFinite(value)) return "—";
	return value.toLocaleString("en-US", {
		maximumFractionDigits: digits,
		minimumFractionDigits: digits
	});
}
function pct(value, digits = 2) {
	if (!Number.isFinite(value)) return "—";
	return `${fmt(value * 100, digits)}%`;
}
function message(error) {
	if (error instanceof EngineError || error instanceof Error) return error.message;
	return "تعذّر الحساب";
}
function Field({ label, value, onChange, step = "0.01" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex min-w-0 flex-col gap-1 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "number",
			inputMode: "decimal",
			step,
			value: Number.isFinite(value) ? String(Math.round(value * 1e6) / 1e6) : "",
			onChange: (event) => onChange(event.target.value === "" ? NaN : Number(event.target.value)),
			className: "h-11 rounded-lg border border-border bg-surface-2 px-3 font-mono text-fg outline-none focus:border-primary"
		})]
	});
}
function Stat({ label, value, down = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border border-border bg-surface px-3 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-xs text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			dir: "ltr",
			className: `mt-1 text-left font-mono text-lg ${down ? "text-down" : "text-fg"}`,
			children: value
		})]
	});
}
function Panel({ title, formula, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex flex-col gap-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-semibold",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				dir: "ltr",
				className: "text-left font-mono text-xs text-muted",
				children: formula
			})]
		}), children]
	});
}
function ChartFrame({ children }) {
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setReady(true), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-64 w-full rounded-lg border border-border bg-surface p-2",
		children: ready ? children : null
	});
}
var axis = {
	stroke: "var(--color-muted)",
	fontSize: 11
};
function ProbabilityLab() {
	const [prior, setPrior] = (0, import_react.useState)(.35);
	const [likelihood, setLikelihood] = (0, import_react.useState)(.8);
	const [falsePositive, setFalsePositive] = (0, import_react.useState)(.15);
	const [left, setLeft] = (0, import_react.useState)(.4);
	const [right, setRight] = (0, import_react.useState)(.25);
	const [trials, setTrials] = (0, import_react.useState)(20);
	const [successes, setSuccesses] = (0, import_react.useState)(12);
	const [chance, setChance] = (0, import_react.useState)(.55);
	const [mu, setMu] = (0, import_react.useState)(0);
	const [sigma, setSigma] = (0, import_react.useState)(1);
	const [x, setX] = (0, import_react.useState)(1.2);
	const posterior = bayes(prior, likelihood, falsePositive);
	const both = left * right;
	const either = union(left, right, both);
	const point = binomialPmf(Math.round(trials), Math.round(successes), chance);
	const cumulative = binomialCdf(Math.round(trials), Math.round(successes), chance);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		title: "محرك الاحتمال",
		formula: "P(H|E) = P(E|H) P(H) / P(E)",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "الاحتمال القبلي P(H)",
						value: prior,
						onChange: setPrior
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "P(دليل | الفرض)",
						value: likelihood,
						onChange: setLikelihood
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "P(دليل | نفي الفرض)",
						value: falsePositive,
						onChange: setFalsePositive
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "P(الدليل)",
						value: fmt(posterior.evidence)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "الاحتمال البعدي",
						value: pct(posterior.posterior)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "الاتحاد إن كانا مستقلين",
						value: pct(either)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "P(A)",
						value: left,
						onChange: setLeft
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "P(B) مستقل",
						value: right,
						onChange: setRight
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "التقاطع",
						value: pct(both)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "عدد المحاولات",
						value: trials,
						step: "1",
						onChange: setTrials
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "عدد النجاحات",
						value: successes,
						step: "1",
						onChange: setSuccesses
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "احتمال النجاح",
						value: chance,
						onChange: setChance
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "كثافة ثنائي الحد",
					value: pct(point)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: "التوزيع التراكمي حتى هذا العدد",
					value: pct(cumulative)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "متوسط التوزيع الطبيعي",
						value: mu,
						onChange: setMu
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "انحرافه",
						value: sigma,
						onChange: setSigma
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "القيمة x",
						value: x,
						onChange: setX
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
				label: "P(X ≤ x)",
				value: pct(normalCdf(x, mu, sigma))
			})
		]
	});
}
function ValueLab() {
	const [rows, setRows] = (0, import_react.useState)([
		{
			label: "ربح قوي",
			probability: .25,
			payoff: 120
		},
		{
			label: "ربح محدود",
			probability: .35,
			payoff: 40
		},
		{
			label: "خسارة",
			probability: .4,
			payoff: -50
		}
	]);
	const result = (0, import_react.useMemo)(() => {
		try {
			return {
				value: expectedValue(rows, true),
				error: ""
			};
		} catch (error) {
			return {
				value: null,
				error: message(error)
			};
		}
	}, [rows]);
	function update(index, patch) {
		setRows((current) => current.map((row, i) => i === index ? {
			...row,
			...patch
		} : row));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		title: "القيمة المتوقعة",
		formula: "E[X] = Σ pᵢ xᵢ    Var = Σ pᵢ (xᵢ − E[X])²",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-3",
				children: rows.map((row, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex flex-col gap-1 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted",
								children: "الناتج"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: row.label,
								onChange: (event) => update(index, { label: event.target.value }),
								className: "h-11 rounded-lg border border-border bg-surface-2 px-3 text-fg outline-none focus:border-primary"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "الاحتمال",
							value: row.probability,
							onChange: (probability) => update(index, { probability })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "العائد",
							value: row.payoff,
							step: "1",
							onChange: (payoff) => update(index, { payoff })
						})
					]
				}, index))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "h-11 self-start rounded-lg border border-border px-4 text-sm text-fg",
				onClick: () => setRows((current) => [...current, {
					label: "ناتج",
					probability: 0,
					payoff: 0
				}]),
				children: "إضافة ناتج"
			}),
			result.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-down",
				children: result.error
			}) : null,
			result.value ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "القيمة المتوقعة",
						value: fmt(result.value.expected, 2),
						down: result.value.expected < 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "التباين",
						value: fmt(result.value.variance, 2)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "الانحراف",
						value: fmt(result.value.stdev, 2)
					})
				]
			}) : null,
			result.value?.normalized ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "عُدّلت الاحتمالات ليجمع مجموعها إلى 1."
			}) : null
		]
	});
}
function MonteLab() {
	const [spot, setSpot] = (0, import_react.useState)(100);
	const [mu, setMu] = (0, import_react.useState)(.08);
	const [sigma, setSigma] = (0, import_react.useState)(.2);
	const [years, setYears] = (0, import_react.useState)(1);
	const [steps, setSteps] = (0, import_react.useState)(12);
	const [paths, setPaths] = (0, import_react.useState)(1500);
	const [seed, setSeed] = (0, import_react.useState)(7);
	const result = (0, import_react.useMemo)(() => {
		try {
			return {
				value: monteCarloTerminals({
					spot,
					mu,
					sigma,
					years,
					steps: Math.round(steps),
					paths: Math.round(paths),
					seed: Math.round(seed)
				}),
				error: ""
			};
		} catch (error) {
			return {
				value: null,
				error: message(error)
			};
		}
	}, [
		spot,
		mu,
		sigma,
		years,
		steps,
		paths,
		seed
	]);
	const pathData = result.value?.samplePaths[0]?.map((_, step) => {
		const row = { step };
		result.value?.samplePaths.forEach((path, index) => {
			row[`p${index}`] = path[step] ?? spot;
		});
		return row;
	}) ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		title: "مونت كارلو",
		formula: "S ← S · exp((μ − ½σ²) Δt + σ √Δt · Z)",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "السعر الابتدائي",
						value: spot,
						step: "1",
						onChange: setSpot
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "العائد السنوي μ",
						value: mu,
						onChange: setMu
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "التقلب السنوي σ",
						value: sigma,
						onChange: setSigma
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "السنوات",
						value: years,
						onChange: setYears
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "الخطوات",
						value: steps,
						step: "1",
						onChange: setSteps
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "المسارات",
						value: paths,
						step: "1",
						onChange: setPaths
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "البذرة",
						value: seed,
						step: "1",
						onChange: setSeed
					})
				]
			}),
			result.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-down",
				children: result.error
			}) : null,
			result.value ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "متوسط النهاية",
							value: fmt(result.value.mean, 2)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "الوسيط",
							value: fmt(result.value.median, 2)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "الشريحة 5%",
							value: fmt(result.value.p5, 2),
							down: result.value.p5 < spot
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "احتمال خسارة رأس المال",
							value: pct(result.value.probabilityOfLoss),
							down: true
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
					width: "100%",
					height: "100%",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
						data: pathData,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, { stroke: "var(--color-border)" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
								dataKey: "step",
								tick: axis
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
								tick: axis,
								width: 48
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {}),
							result.value.samplePaths.map((_, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
								type: "monotone",
								dataKey: `p${index}`,
								dot: false,
								strokeWidth: 1.5,
								stroke: index % 2 === 0 ? "var(--color-primary)" : "var(--color-muted)"
							}, index))
						]
					})
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
					width: "100%",
					height: "100%",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
						data: result.value.histogram.map((bin) => ({
							...bin,
							mid: (bin.from + bin.to) / 2
						})),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, { stroke: "var(--color-border)" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
								dataKey: "mid",
								tick: axis,
								tickFormatter: (value) => fmt(value, 0)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
								tick: axis,
								width: 36
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
								dataKey: "count",
								fill: "var(--color-primary)",
								radius: 4
							})
						]
					})
				}) })
			] }) : null
		]
	});
}
function BacktestLab() {
	const [fast, setFast] = (0, import_react.useState)(3);
	const [slow, setSlow] = (0, import_react.useState)(8);
	const result = (0, import_react.useMemo)(() => backtestMovingAverage(samplePrices, Math.round(fast), Math.round(slow), 12), [fast, slow]);
	const data = result.equity.map((value, index) => ({
		index,
		strategy: value,
		hold: result.buyHold[index] ?? value
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		title: "الاختبار التاريخي",
		formula: "إشارة عند الإغلاق t−1: شراء إذا SMA السريع > SMA البطيء",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "سلسلة شهرية جاهزة من 36 سعرًا. الصفقة تُحتسب على عائد الفترة التالية، بلا نظر إلى المستقبل."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "نافذة سريعة",
					value: fast,
					step: "1",
					onChange: setFast
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "نافذة بطيئة",
					value: slow,
					step: "1",
					onChange: setSlow
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "عائد الاستراتيجية",
						value: pct(result.totalReturn),
						down: result.totalReturn < 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "الشراء والاحتفاظ",
						value: pct(result.buyHoldReturn)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "أقصى تراجع",
						value: pct(result.maxDrawdown),
						down: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "نسبة شارب سنوية",
						value: fmt(result.sharpe, 2)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "معدل الفوز في السوق",
						value: pct(result.winRate)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "عدد مرات الدخول",
						value: fmt(result.trades, 0)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
				width: "100%",
				height: "100%",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
					data,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, { stroke: "var(--color-border)" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
							dataKey: "index",
							tick: axis
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
							tick: axis,
							width: 48
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Legend, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
							type: "monotone",
							dataKey: "strategy",
							name: "الاستراتيجية",
							dot: false,
							stroke: "var(--color-primary)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
							type: "monotone",
							dataKey: "hold",
							name: "الشراء والاحتفاظ",
							dot: false,
							stroke: "var(--color-muted)"
						})
					]
				})
			}) })
		]
	});
}
function RiskLab() {
	const [alpha, setAlpha] = (0, import_react.useState)(.05);
	const returns = (0, import_react.useMemo)(() => returnsFromPrices(samplePrices), []);
	const result = (0, import_react.useMemo)(() => {
		try {
			return {
				value: riskReport(returns, alpha, 12),
				error: ""
			};
		} catch (error) {
			return {
				value: null,
				error: message(error)
			};
		}
	}, [returns, alpha]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		title: "محرك المخاطر",
		formula: "VaR و CVaR على الذيل الأيسر، والتراجع من منحنى رأس المال",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "العوائد الشهرية مشتقة من سلسلة الأسعار نفسها. الخسارة تُعرض رقمًا موجبًا."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "مستوى الذيل α",
				value: alpha,
				onChange: setAlpha
			}),
			result.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-down",
				children: result.error
			}) : null,
			result.value ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "متوسط العائد الشهري",
						value: pct(result.value.mean)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "تقلب سنوي",
						value: pct(result.value.annualizedVolatility)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "شارب",
						value: fmt(result.value.sharpe, 2)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "سورتينو",
						value: fmt(result.value.sortino, 2)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "VaR تاريخي",
						value: pct(result.value.historicalVar),
						down: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "VaR معلمي",
						value: pct(result.value.parametricVar),
						down: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "CVaR",
						value: pct(result.value.cvar),
						down: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "أقصى تراجع",
						value: pct(result.value.maxDrawdown),
						down: true
					})
				]
			}) : null
		]
	});
}
function KellyLab() {
	const [probability, setProbability] = (0, import_react.useState)(.56);
	const [netOdds, setNetOdds] = (0, import_react.useState)(1.2);
	const [bankroll, setBankroll] = (0, import_react.useState)(1e4);
	const [fraction, setFraction] = (0, import_react.useState)(.5);
	const [excess, setExcess] = (0, import_react.useState)(.06);
	const [variance, setVariance] = (0, import_react.useState)(.04);
	const result = (0, import_react.useMemo)(() => {
		try {
			return {
				value: fractionalKelly(probability, netOdds, fraction, bankroll),
				error: ""
			};
		} catch (error) {
			return {
				value: null,
				error: message(error)
			};
		}
	}, [
		probability,
		netOdds,
		fraction,
		bankroll
	]);
	const ladder = result.value ? [
		.25,
		.5,
		1
	].map((part) => {
		const used = Math.min(.999, Math.max(0, result.value.full) * part);
		return {
			part,
			used,
			growth: logGrowth(probability, netOdds, used)
		};
	}) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		title: "معيار كيلي",
		formula: "f* = (b p − q) / b     f المستمر = μ / σ²",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "احتمال الربح p",
						value: probability,
						onChange: setProbability
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "العائد الصافي b لكل وحدة",
						value: netOdds,
						onChange: setNetOdds
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "رأس المال",
						value: bankroll,
						step: "1",
						onChange: setBankroll
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "كسر كيلي",
						value: fraction,
						onChange: setFraction
					})
				]
			}),
			result.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-down",
				children: result.error
			}) : null,
			result.value ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "كيلي الكامل",
						value: pct(result.value.full),
						down: !result.value.hasEdge
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "الحصة المستخدمة",
						value: pct(result.value.used)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "مبلغ المركز",
						value: fmt(result.value.stake, 2)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "نمو لوغاريتمي متوقع",
						value: fmt(result.value.growth, 4)
					})
				]
			}) : null,
			result.value && !result.value.hasEdge ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-down",
				children: "لا أفضلية. كيلي الكامل سالب، والحصة العملية صفر."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: ladder.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: `نمو عند ${pct(row.part, 0)} من كيلي`,
					value: fmt(row.growth, 4)
				}, row.part))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "عائد فائض مستمر",
						value: excess,
						onChange: setExcess
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "تباين العائد",
						value: variance,
						onChange: setVariance
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "كيلي المستمر",
						value: fmt(continuousKelly(excess, variance), 3)
					})
				]
			})
		]
	});
}
function PortfolioLab() {
	const [weights, setWeights] = (0, import_react.useState)([
		1 / 3,
		1 / 3,
		1 / 3
	]);
	function retarget(index, percent) {
		setWeights((current) => {
			const next = current.map((weight, i) => i === index ? Math.max(0, percent) / 100 : weight);
			const sum = next.reduce((total, weight) => total + weight, 0);
			if (sum <= 0) return current;
			return next.map((weight) => weight / sum);
		});
	}
	const result = (0, import_react.useMemo)(() => {
		try {
			return {
				value: analyzePortfolio(assetReturns, weights),
				error: ""
			};
		} catch (error) {
			return {
				value: null,
				error: message(error)
			};
		}
	}, [weights]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		title: "المحفظة ومصفوفة التغاير",
		formula: "σₚ² = wᵀ Σ w",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4",
				children: assetNames.map((name, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							dir: "ltr",
							className: "font-mono text-primary",
							children: pct(weights[index] ?? 0, 1)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "range",
						min: 0,
						max: 100,
						value: Math.round((weights[index] ?? 0) * 100),
						onChange: (event) => retarget(index, Number(event.target.value)),
						className: "h-11 accent-primary"
					})]
				}, name))
			}),
			result.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-down",
				children: result.error
			}) : null,
			result.value ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "عائد المحفظة الشهري",
							value: pct(result.value.expectedReturn)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "تباين المحفظة",
							value: fmt(result.value.variance, 6)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "انحراف المحفظة",
							value: pct(result.value.volatility)
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Matrix, {
					title: "مصفوفة التغاير Σ",
					matrix: result.value.covariance,
					digits: 6
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Matrix, {
					title: "مصفوفة الارتباط",
					matrix: result.value.correlation,
					digits: 3
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-3 sm:grid-cols-3",
					children: result.value.minimumVarianceWeights.map((weight, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: `أقل تباين: ${assetNames[index]}`,
						value: pct(weight, 1)
					}, assetNames[index]))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "أوزان أقل تباين غير مقيدة، وقد تتضمّن بيعًا على المكشوف إن كان الوزن سالبًا."
				})
			] }) : null
		]
	});
}
function Matrix({ title, matrix, digits }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-x-auto rounded-lg border border-border",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full min-w-80 border-collapse text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
					className: "px-3 py-2 text-right text-muted",
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "px-3 py-2" }), assetNames.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					className: "px-3 py-2 text-right font-medium text-muted",
					children: name
				}, name))] }) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: matrix.map((row, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-t border-border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-3 py-2 text-right font-medium text-muted",
						children: assetNames[i]
					}), row.map((value, j) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						dir: "ltr",
						className: "px-3 py-2 text-left font-mono text-fg",
						children: fmt(value, digits)
					}, j))]
				}, assetNames[i])) })
			]
		})
	});
}
var views = {
	probability: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProbabilityLab, {}),
	value: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ValueLab, {}),
	monte: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonteLab, {}),
	backtest: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BacktestLab, {}),
	risk: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RiskLab, {}),
	kelly: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KellyLab, {}),
	portfolio: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortfolioLab, {})
};
function Studio() {
	const [active, setActive] = (0, import_react.useState)("probability");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "min-h-screen bg-bg text-fg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary font-mono text-sm font-medium text-primary-fg",
						children: "DA"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-semibold tracking-tight",
							children: "Dream Analytics Pro AI"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 max-w-2xl text-sm leading-relaxed text-muted",
							children: "مختبر قرار كمّي: احتمال، قيمة متوقعة، مونت كارلو، اختبار تاريخي، مخاطر، كيلي، ومحفظة مع مصفوفة التغاير."
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-7",
					children: labs.map((lab) => {
						const Icon = lab.icon;
						const on = active === lab.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActive(lab.id),
							className: `flex h-11 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm ${on ? "border-primary bg-primary text-primary-fg" : "border-border bg-surface text-fg"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								className: "size-4",
								"aria-hidden": "true"
							}), lab.label]
						}, lab.id);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl border border-border bg-surface-2 p-4 sm:p-6",
					children: views[active]()
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs leading-relaxed text-muted",
					children: "أداة تحليل تعليمي لحجم المركز والمخاطر. ليست توصية بشراء أو بيع."
				})
			]
		})
	});
}
var SplitComponent = Studio;
export { SplitComponent as component };
