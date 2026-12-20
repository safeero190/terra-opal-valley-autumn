import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Dices,
  Grid3x3,
  LineChart,
  Scale,
  Shield,
  Sigma,
  Target,
  type LucideIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart as Lines,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { backtestMovingAverage } from "@/lib/engines/backtest";
import { expectedValue, type Outcome } from "@/lib/engines/expected-value";
import { continuousKelly, fractionalKelly, logGrowth } from "@/lib/engines/kelly";
import { EngineError } from "@/lib/engines/math";
import { monteCarloTerminals } from "@/lib/engines/monte-carlo";
import { analyzePortfolio } from "@/lib/engines/portfolio";
import { bayes, binomialCdf, binomialPmf, normalCdf, union } from "@/lib/engines/probability";
import { returnsFromPrices, riskReport } from "@/lib/engines/risk";
import { assetNames, assetReturns, samplePrices } from "@/lib/engines/samples";

type LabId = "probability" | "value" | "monte" | "backtest" | "risk" | "kelly" | "portfolio";

const labs: { id: LabId; label: string; icon: LucideIcon }[] = [
  { id: "probability", label: "الاحتمال", icon: Sigma },
  { id: "value", label: "القيمة المتوقعة", icon: Scale },
  { id: "monte", label: "مونت كارلو", icon: Dices },
  { id: "backtest", label: "الاختبار التاريخي", icon: LineChart },
  { id: "risk", label: "المخاطر", icon: Shield },
  { id: "kelly", label: "كيلي", icon: Target },
  { id: "portfolio", label: "المحفظة", icon: Grid3x3 },
];

function fmt(value: number, digits = 4): string {
  if (!Number.isFinite(value)) return "—";
  return value.toLocaleString("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });
}

function pct(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return "—";
  return `${fmt(value * 100, digits)}%`;
}

function message(error: unknown): string {
  if (error instanceof EngineError || error instanceof Error) return error.message;
  return "تعذّر الحساب";
}

function Field({
  label,
  value,
  onChange,
  step = "0.01",
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: string;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-sm">
      <span className="text-muted">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        step={step}
        value={Number.isFinite(value) ? String(Math.round(value * 1e6) / 1e6) : ""}
        onChange={(event) => onChange(event.target.value === "" ? Number.NaN : Number(event.target.value))}
        className="h-11 rounded-lg border border-border bg-surface-2 px-3 font-mono text-fg outline-none focus:border-primary"
      />
    </label>
  );
}

function Stat({ label, value, down = false }: { label: string; value: string; down?: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-3">
      <div className="text-xs text-muted">{label}</div>
      <div dir="ltr" className={`mt-1 text-left font-mono text-lg ${down ? "text-down" : "text-fg"}`}>
        {value}
      </div>
    </div>
  );
}

function parseSeries(text: string): number[] {
  return text
    .split(/[\s,;]+/)
    .map((part) => Number(part))
    .filter((value) => Number.isFinite(value));
}

function SeriesBox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-muted">{label}</span>
      <textarea
        value={value}
        rows={3}
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-lg border border-border bg-surface-2 px-3 py-2 font-mono text-sm text-fg outline-none focus:border-primary"
      />
    </label>
  );
}

function Panel({
  title,
  formula,
  children,
}: {
  title: string;
  formula: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold">{title}</h2>
        <p dir="ltr" className="text-left font-mono text-xs text-muted">
          {formula}
        </p>
      </header>
      {children}
    </section>
  );
}

function ChartFrame({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <div className="h-64 w-full rounded-lg border border-border bg-surface p-2">
      {ready ? children : null}
    </div>
  );
}

const axis = { stroke: "var(--color-muted)", fontSize: 11 };

function ProbabilityLab() {
  const [prior, setPrior] = useState(0.35);
  const [likelihood, setLikelihood] = useState(0.8);
  const [falsePositive, setFalsePositive] = useState(0.15);
  const [left, setLeft] = useState(0.4);
  const [right, setRight] = useState(0.25);
  const [trials, setTrials] = useState(20);
  const [successes, setSuccesses] = useState(12);
  const [chance, setChance] = useState(0.55);
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1);
  const [x, setX] = useState(1.2);

  const posterior = bayes(prior, likelihood, falsePositive);
  const both = left * right;
  const either = union(left, right, both);
  const point = binomialPmf(Math.round(trials), Math.round(successes), chance);
  const cumulative = binomialCdf(Math.round(trials), Math.round(successes), chance);

  return (
    <Panel title="محرك الاحتمال" formula="P(H|E) = P(E|H) P(H) / P(E)">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="الاحتمال القبلي P(H)" value={prior} onChange={setPrior} />
        <Field label="P(دليل | الفرض)" value={likelihood} onChange={setLikelihood} />
        <Field label="P(دليل | نفي الفرض)" value={falsePositive} onChange={setFalsePositive} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="P(الدليل)" value={fmt(posterior.evidence)} />
        <Stat label="الاحتمال البعدي" value={pct(posterior.posterior)} />
        <Stat label="الاتحاد إن كانا مستقلين" value={pct(either)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="P(A)" value={left} onChange={setLeft} />
        <Field label="P(B) مستقل" value={right} onChange={setRight} />
        <Stat label="التقاطع" value={pct(both)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="عدد المحاولات" value={trials} step="1" onChange={setTrials} />
        <Field label="عدد النجاحات" value={successes} step="1" onChange={setSuccesses} />
        <Field label="احتمال النجاح" value={chance} onChange={setChance} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Stat label="كثافة ثنائي الحد" value={pct(point)} />
        <Stat label="التوزيع التراكمي حتى هذا العدد" value={pct(cumulative)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="متوسط التوزيع الطبيعي" value={mu} onChange={setMu} />
        <Field label="انحرافه" value={sigma} onChange={setSigma} />
        <Field label="القيمة x" value={x} onChange={setX} />
      </div>
      <Stat label="P(X ≤ x)" value={pct(normalCdf(x, mu, sigma))} />
    </Panel>
  );
}

function ValueLab() {
  const [rows, setRows] = useState<Outcome[]>([
    { label: "ربح قوي", probability: 0.25, payoff: 120 },
    { label: "ربح محدود", probability: 0.35, payoff: 40 },
    { label: "خسارة", probability: 0.4, payoff: -50 },
  ]);

  const result = useMemo(() => {
    try {
      return { value: expectedValue(rows, true), error: "" };
    } catch (error) {
      return { value: null, error: message(error) };
    }
  }, [rows]);

  function update(index: number, patch: Partial<Outcome>) {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  return (
    <Panel title="القيمة المتوقعة" formula="E[X] = Σ pᵢ xᵢ    Var = Σ pᵢ (xᵢ − E[X])²">
      <div className="flex flex-col gap-3">
        {rows.map((row, index) => (
          <div key={index} className="grid gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted">الناتج</span>
              <input
                value={row.label}
                onChange={(event) => update(index, { label: event.target.value })}
                className="h-11 rounded-lg border border-border bg-surface-2 px-3 text-fg outline-none focus:border-primary"
              />
            </label>
            <Field
              label="الاحتمال"
              value={row.probability}
              onChange={(probability) => update(index, { probability })}
            />
            <Field label="العائد" value={row.payoff} step="1" onChange={(payoff) => update(index, { payoff })} />
          </div>
        ))}
      </div>
      <button
        type="button"
        className="h-11 self-start rounded-lg border border-border px-4 text-sm text-fg"
        onClick={() => setRows((current) => [...current, { label: "ناتج", probability: 0, payoff: 0 }])}
      >
        إضافة ناتج
      </button>
      {result.error ? <p className="text-sm text-down">{result.error}</p> : null}
      {result.value ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="القيمة المتوقعة" value={fmt(result.value.expected, 2)} down={result.value.expected < 0} />
          <Stat label="التباين" value={fmt(result.value.variance, 2)} />
          <Stat label="الانحراف" value={fmt(result.value.stdev, 2)} />
        </div>
      ) : null}
      {result.value?.normalized ? (
        <p className="text-sm text-muted">عُدّلت الاحتمالات ليجمع مجموعها إلى 1.</p>
      ) : null}
    </Panel>
  );
}

function MonteLab() {
  const [spot, setSpot] = useState(100);
  const [mu, setMu] = useState(0.08);
  const [sigma, setSigma] = useState(0.2);
  const [years, setYears] = useState(1);
  const [steps, setSteps] = useState(12);
  const [paths, setPaths] = useState(1500);
  const [seed, setSeed] = useState(7);

  const result = useMemo(() => {
    try {
      return {
        value: monteCarloTerminals({
          spot,
          mu,
          sigma,
          years,
          steps: Math.round(steps),
          paths: Math.round(paths),
          seed: Math.round(seed),
        }),
        error: "",
      };
    } catch (error) {
      return { value: null, error: message(error) };
    }
  }, [spot, mu, sigma, years, steps, paths, seed]);

  const pathData =
    result.value?.samplePaths[0]?.map((_, step) => {
      const row: Record<string, number> = { step };
      result.value?.samplePaths.forEach((path, index) => {
        row[`p${index}`] = path[step] ?? spot;
      });
      return row;
    }) ?? [];

  return (
    <Panel title="مونت كارلو" formula="S ← S · exp((μ − ½σ²) Δt + σ √Δt · Z)">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="السعر الابتدائي" value={spot} step="1" onChange={setSpot} />
        <Field label="العائد السنوي μ" value={mu} onChange={setMu} />
        <Field label="التقلب السنوي σ" value={sigma} onChange={setSigma} />
        <Field label="السنوات" value={years} onChange={setYears} />
        <Field label="الخطوات" value={steps} step="1" onChange={setSteps} />
        <Field label="المسارات" value={paths} step="1" onChange={setPaths} />
        <Field label="البذرة" value={seed} step="1" onChange={setSeed} />
      </div>
      {result.error ? <p className="text-sm text-down">{result.error}</p> : null}
      {result.value ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="متوسط النهاية" value={fmt(result.value.mean, 2)} />
            <Stat label="الوسيط" value={fmt(result.value.median, 2)} />
            <Stat label="الشريحة 5%" value={fmt(result.value.p5, 2)} down={result.value.p5 < spot} />
            <Stat label="احتمال خسارة رأس المال" value={pct(result.value.probabilityOfLoss)} down />
          </div>
          <ChartFrame>
            <ResponsiveContainer width="100%" height="100%">
              <Lines data={pathData}>
                <CartesianGrid stroke="var(--color-border)" />
                <XAxis dataKey="step" tick={axis} />
                <YAxis tick={axis} width={48} />
                <Tooltip />
                {result.value.samplePaths.map((_, index) => (
                  <Line
                    key={index}
                    type="monotone"
                    dataKey={`p${index}`}
                    dot={false}
                    strokeWidth={1.5}
                    stroke={index % 2 === 0 ? "var(--color-primary)" : "var(--color-muted)"}
                  />
                ))}
              </Lines>
            </ResponsiveContainer>
          </ChartFrame>
          <ChartFrame>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={result.value.histogram.map((bin) => ({ ...bin, mid: (bin.from + bin.to) / 2 }))}>
                <CartesianGrid stroke="var(--color-border)" />
                <XAxis dataKey="mid" tick={axis} tickFormatter={(value: number) => fmt(value, 0)} />
                <YAxis tick={axis} width={36} />
                <Tooltip />
                <Bar dataKey="count" fill="var(--color-primary)" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </>
      ) : null}
    </Panel>
  );
}

function BacktestLab() {
  const [fast, setFast] = useState(3);
  const [slow, setSlow] = useState(8);
  const [pricesText, setPricesText] = useState(samplePrices.join(", "));
  const prices = useMemo(() => parseSeries(pricesText), [pricesText]);
  const result = useMemo(() => {
    if (prices.length < 4) return null;
    return backtestMovingAverage(prices, Math.max(1, Math.round(fast)), Math.max(1, Math.round(slow)), 12);
  }, [prices, fast, slow]);
  const data =
    result?.equity.map((value, index) => ({
      index,
      strategy: value,
      hold: result.buyHold[index] ?? value,
    })) ?? [];

  return (
    <Panel title="الاختبار التاريخي" formula="إشارة عند الإغلاق t−1: شراء إذا SMA السريع > SMA البطيء">
      <SeriesBox label="الأسعار بالترتيب، مفصولة بفاصلة" value={pricesText} onChange={setPricesText} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="نافذة سريعة" value={fast} step="1" onChange={setFast} />
        <Field label="نافذة بطيئة" value={slow} step="1" onChange={setSlow} />
      </div>
      {prices.length < 4 ? <p className="text-sm text-down">يلزم أربعة أسعار على الأقل.</p> : null}
      {result ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="عائد الاستراتيجية" value={pct(result.totalReturn)} down={result.totalReturn < 0} />
            <Stat label="الشراء والاحتفاظ" value={pct(result.buyHoldReturn)} />
            <Stat label="أقصى تراجع" value={pct(result.maxDrawdown)} down />
            <Stat label="نسبة شارب سنوية" value={fmt(result.sharpe, 2)} />
            <Stat label="معدل الفوز في السوق" value={pct(result.winRate)} />
            <Stat label="عدد مرات الدخول" value={fmt(result.trades, 0)} />
          </div>
          <ChartFrame>
            <ResponsiveContainer width="100%" height="100%">
              <Lines data={data}>
                <CartesianGrid stroke="var(--color-border)" />
                <XAxis dataKey="index" tick={axis} />
                <YAxis tick={axis} width={48} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="strategy" name="الاستراتيجية" dot={false} stroke="var(--color-primary)" />
                <Line type="monotone" dataKey="hold" name="الشراء والاحتفاظ" dot={false} stroke="var(--color-muted)" />
              </Lines>
            </ResponsiveContainer>
          </ChartFrame>
        </>
      ) : null}
    </Panel>
  );
}

function RiskLab() {
  const [alpha, setAlpha] = useState(0.05);
  const [pricesText, setPricesText] = useState(samplePrices.join(", "));
  const returns = useMemo(() => returnsFromPrices(parseSeries(pricesText)), [pricesText]);
  const result = useMemo(() => {
    try {
      if (returns.length < 2) return { value: null, error: "يلزم سعران على الأقل." };
      return { value: riskReport(returns, alpha, 12), error: "" };
    } catch (error) {
      return { value: null, error: message(error) };
    }
  }, [returns, alpha]);

  return (
    <Panel title="محرك المخاطر" formula="VaR و CVaR على الذيل الأيسر، والتراجع من منحنى رأس المال">
      <SeriesBox label="الأسعار، والعوائد تُشتق منها. الخسارة رقم موجب" value={pricesText} onChange={setPricesText} />
      <Field label="مستوى الذيل α" value={alpha} onChange={setAlpha} />
      {result.error ? <p className="text-sm text-down">{result.error}</p> : null}
      {result.value ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="متوسط العائد الشهري" value={pct(result.value.mean)} />
          <Stat label="تقلب سنوي" value={pct(result.value.annualizedVolatility)} />
          <Stat label="شارب" value={fmt(result.value.sharpe, 2)} />
          <Stat label="سورتينو" value={fmt(result.value.sortino, 2)} />
          <Stat label="VaR تاريخي" value={pct(result.value.historicalVar)} down />
          <Stat label="VaR معلمي" value={pct(result.value.parametricVar)} down />
          <Stat label="CVaR" value={pct(result.value.cvar)} down />
          <Stat label="أقصى تراجع" value={pct(result.value.maxDrawdown)} down />
        </div>
      ) : null}
    </Panel>
  );
}

function KellyLab() {
  const [probability, setProbability] = useState(0.56);
  const [netOdds, setNetOdds] = useState(1.2);
  const [bankroll, setBankroll] = useState(10000);
  const [fraction, setFraction] = useState(0.5);
  const [excess, setExcess] = useState(0.06);
  const [variance, setVariance] = useState(0.04);

  const result = useMemo(() => {
    try {
      return {
        value: fractionalKelly(probability, netOdds, fraction, bankroll),
        error: "",
      };
    } catch (error) {
      return { value: null, error: message(error) };
    }
  }, [probability, netOdds, fraction, bankroll]);

  const ladder = result.value
    ? [0.25, 0.5, 1].map((part) => {
        const used = Math.min(0.999, Math.max(0, result.value!.full) * part);
        return { part, used, growth: logGrowth(probability, netOdds, used) };
      })
    : [];

  return (
    <Panel title="معيار كيلي" formula="f* = (b p − q) / b     f المستمر = μ / σ²">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="احتمال الربح p" value={probability} onChange={setProbability} />
        <Field label="العائد الصافي b لكل وحدة" value={netOdds} onChange={setNetOdds} />
        <Field label="رأس المال" value={bankroll} step="1" onChange={setBankroll} />
        <Field label="كسر كيلي" value={fraction} onChange={setFraction} />
      </div>
      {result.error ? <p className="text-sm text-down">{result.error}</p> : null}
      {result.value ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="كيلي الكامل" value={pct(result.value.full)} down={!result.value.hasEdge} />
          <Stat label="الحصة المستخدمة" value={pct(result.value.used)} />
          <Stat label="مبلغ المركز" value={fmt(result.value.stake, 2)} />
          <Stat label="نمو لوغاريتمي متوقع" value={fmt(result.value.growth, 4)} />
        </div>
      ) : null}
      {result.value && !result.value.hasEdge ? (
        <p className="text-sm text-down">لا أفضلية. كيلي الكامل سالب، والحصة العملية صفر.</p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-3">
        {ladder.map((row) => (
          <Stat
            key={row.part}
            label={`نمو عند ${pct(row.part, 0)} من كيلي`}
            value={fmt(row.growth, 4)}
          />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="عائد فائض مستمر" value={excess} onChange={setExcess} />
        <Field label="تباين العائد" value={variance} onChange={setVariance} />
        <Stat label="كيلي المستمر" value={fmt(continuousKelly(excess, variance), 3)} />
      </div>
    </Panel>
  );
}

function PortfolioLab() {
  const [weights, setWeights] = useState([1 / 3, 1 / 3, 1 / 3]);
  const [names, setNames] = useState<string[]>([...assetNames]);
  const [series, setSeries] = useState<number[][]>(assetReturns.map((row) => [...row]));

  function retarget(index: number, percent: number) {
    setWeights((current) => {
      const next = current.map((weight, i) => (i === index ? Math.max(0, percent) / 100 : weight));
      const sum = next.reduce((total, weight) => total + weight, 0);
      if (sum <= 0) return current;
      return next.map((weight) => weight / sum);
    });
  }

  function setCell(asset: number, period: number, value: number) {
    setSeries((current) =>
      current.map((row, index) => (index === asset ? row.map((cell, t) => (t === period ? value : cell)) : row)),
    );
  }

  const result = useMemo(() => {
    try {
      if (series.some((row) => row.length < 2 || row.some((value) => !Number.isFinite(value)))) {
        return { value: null, error: "كل أصل يحتاج عائدين رقميين على الأقل." };
      }
      return { value: analyzePortfolio(series, weights), error: "" };
    } catch (error) {
      return { value: null, error: message(error) };
    }
  }, [series, weights]);

  const canApplyMin =
    result.value != null && result.value.minimumVarianceWeights.every((weight) => weight >= -0.001);

  return (
    <Panel title="المحفظة ومصفوفة التغاير" formula="σₚ² = wᵀ Σ w">
      <div className="overflow-x-auto">
        <table className="border-collapse text-sm">
          <thead>
            <tr>
              <th className="px-2 py-2 text-right font-medium text-muted">الأصل</th>
              {series[0]?.map((_, period) => (
                <th key={period} className="px-2 py-2 text-left font-mono text-muted">
                  {period + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {names.map((name, asset) => (
              <tr key={asset}>
                <th className="px-2 py-1 text-right">
                  <input
                    value={name}
                    onChange={(event) =>
                      setNames((current) => current.map((item, index) => (index === asset ? event.target.value : item)))
                    }
                    className="h-11 w-24 rounded-lg border border-border bg-surface-2 px-2 text-fg outline-none focus:border-primary"
                  />
                </th>
                {series[asset]?.map((value, period) => (
                  <td key={period} className="px-1 py-1">
                    <input
                      type="number"
                      step="0.01"
                      value={Number.isFinite(value) ? String(Math.round(value * 1e6) / 1e6) : ""}
                      onChange={(event) =>
                        setCell(asset, period, event.target.value === "" ? Number.NaN : Number(event.target.value))
                      }
                      className="h-11 w-20 rounded-lg border border-border bg-surface-2 px-2 font-mono text-fg outline-none focus:border-primary"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid gap-4">
        {names.map((name, index) => (
          <label key={index} className="flex flex-col gap-2 text-sm">
            <span className="flex items-center justify-between">
              <span>{name}</span>
              <span dir="ltr" className="font-mono text-primary">
                {pct(weights[index] ?? 0, 1)}
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round((weights[index] ?? 0) * 100)}
              onChange={(event) => retarget(index, Number(event.target.value))}
              className="h-11 accent-primary"
            />
          </label>
        ))}
      </div>
      {result.error ? <p className="text-sm text-down">{result.error}</p> : null}
      {result.value ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="عائد المحفظة الشهري" value={pct(result.value.expectedReturn)} />
            <Stat label="تباين المحفظة" value={fmt(result.value.variance, 6)} />
            <Stat label="انحراف المحفظة" value={pct(result.value.volatility)} />
          </div>
          <Matrix title="مصفوفة التغاير Σ" names={names} matrix={result.value.covariance} digits={6} />
          <Matrix title="مصفوفة الارتباط" names={names} matrix={result.value.correlation} digits={3} />
          <button
            type="button"
            disabled={!canApplyMin}
            onClick={() => {
              const next = result.value!.minimumVarianceWeights.map((weight) => Math.max(0, weight));
              const sum = next.reduce((total, weight) => total + weight, 0);
              if (sum > 0) setWeights(next.map((weight) => weight / sum));
            }}
            className="h-11 self-start rounded-lg bg-primary px-4 text-sm text-primary-fg disabled:opacity-40"
          >
            طبّق أوزان أقل تباين
          </button>
          <div className="grid gap-3 sm:grid-cols-3">
            {result.value.minimumVarianceWeights.map((weight, index) => (
              <Stat key={names[index]} label={`أقل تباين: ${names[index]}`} value={pct(weight, 1)} />
            ))}
          </div>
          <p className="text-sm text-muted">
            {canApplyMin
              ? "الأوزان المقترحة موجبة ويمكن تطبيقها على المزالج."
              : "الحل غير المقيّد يتضمّن بيعًا على المكشوف، لذلك لا يُفرض على المزالج."}
          </p>
        </>
      ) : null}
    </Panel>
  );
}

function Matrix({
  title,
  names,
  matrix,
  digits,
}: {
  title: string;
  names: string[];
  matrix: number[][];
  digits: number;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-80 border-collapse text-sm">
        <caption className="px-3 py-2 text-right text-muted">{title}</caption>
        <thead>
          <tr>
            <th className="px-3 py-2" />
            {names.map((name) => (
              <th key={name} className="px-3 py-2 text-right font-medium text-muted">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={names[i] ?? i} className="border-t border-border">
              <th className="px-3 py-2 text-right font-medium text-muted">{names[i]}</th>
              {row.map((value, j) => (
                <td key={j} dir="ltr" className="px-3 py-2 text-left font-mono text-fg">
                  {fmt(value, digits)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const views: Record<LabId, () => ReactNode> = {
  probability: () => <ProbabilityLab />,
  value: () => <ValueLab />,
  monte: () => <MonteLab />,
  backtest: () => <BacktestLab />,
  risk: () => <RiskLab />,
  kelly: () => <KellyLab />,
  portfolio: () => <PortfolioLab />,
};

export function Studio() {
  const [active, setActive] = useState<LabId>("probability");

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
        <header className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary font-mono text-sm font-medium text-primary-fg">
            DA
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight">Dream Analytics Pro AI</h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
              مختبر قرار كمّي: احتمال، قيمة متوقعة، مونت كارلو، اختبار تاريخي، مخاطر، كيلي، ومحفظة مع مصفوفة التغاير.
            </p>
          </div>
        </header>
        <nav className="flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-7">
          {labs.map((lab) => {
            const Icon = lab.icon;
            const on = active === lab.id;
            return (
              <button
                key={lab.id}
                type="button"
                onClick={() => setActive(lab.id)}
                className={`flex h-11 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm ${
                  on
                    ? "border-primary bg-primary text-primary-fg"
                    : "border-border bg-surface text-fg"
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
                {lab.label}
              </button>
            );
          })}
        </nav>
        <div className="rounded-xl border border-border bg-surface-2 p-4 sm:p-6">{views[active]()}</div>
        <p className="text-xs leading-relaxed text-muted">
          أداة تحليل تعليمي لحجم المركز والمخاطر. ليست توصية بشراء أو بيع.
        </p>
      </div>
    </main>
  );
}
