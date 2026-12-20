import 'package:flutter/material.dart';

import '../engines/math.dart';
import '../engines/monte_carlo.dart';
import '../widgets/lab_widgets.dart';

class MonteCarloScreen extends StatefulWidget {
  const MonteCarloScreen({super.key});
  @override
  State<MonteCarloScreen> createState() => _MonteCarloScreenState();
}

class _MonteCarloScreenState extends State<MonteCarloScreen> {
  double spot = 100;
  double mu = 0.08;
  double sigma = 0.2;
  double years = 1;
  double steps = 12;
  double paths = 1500;
  double seed = 7;

  @override
  Widget build(BuildContext context) {
    String error = '';
    MonteCarloResult? result;
    try {
      result = monteCarloTerminals(
        spot: spot,
        mu: mu,
        sigma: sigma,
        years: years,
        steps: steps.round(),
        paths: paths.round(),
        seed: seed.round(),
      );
    } on EngineException catch (caught) {
      error = caught.message;
    }
    final peak = result == null ? 1 : result.histogram.fold<int>(1, (max, bin) => bin.count > max ? bin.count : max);
    return LabPage(
      title: 'مونت كارلو',
      formula: 'S ← S · exp((μ − ½σ²) Δt + σ √Δt · Z)',
      children: [
        NumField(label: 'السعر الابتدائي', value: spot, onChanged: (v) => setState(() => spot = v)),
        NumField(label: 'العائد السنوي', value: mu, onChanged: (v) => setState(() => mu = v)),
        NumField(label: 'التقلب السنوي', value: sigma, onChanged: (v) => setState(() => sigma = v)),
        NumField(label: 'السنوات', value: years, onChanged: (v) => setState(() => years = v)),
        NumField(label: 'الخطوات', value: steps, onChanged: (v) => setState(() => steps = v)),
        NumField(label: 'المسارات', value: paths, onChanged: (v) => setState(() => paths = v)),
        NumField(label: 'البذرة', value: seed, onChanged: (v) => setState(() => seed = v)),
        if (error.isNotEmpty) Text(error, style: const TextStyle(color: loss)),
        if (result != null) ...[
          StatTile(label: 'متوسط النهاية', value: fmt(result.meanTerminal, 2)),
          StatTile(label: 'الوسيط', value: fmt(result.median, 2)),
          StatTile(label: 'الشريحة 5%', value: fmt(result.p5, 2), negative: result.p5 < spot),
          StatTile(label: 'الشريحة 95%', value: fmt(result.p95, 2)),
          StatTile(label: 'احتمال خسارة رأس المال', value: pct(result.probabilityOfLoss), negative: true),
          const SizedBox(height: 8),
          for (final bin in result.histogram)
            Padding(
              padding: const EdgeInsets.only(bottom: 4),
              child: Row(
                children: [
                  SizedBox(
                    width: 72,
                    child: Text(fmt(bin.from, 0), textDirection: TextDirection.ltr, style: const TextStyle(color: muted, fontSize: 12)),
                  ),
                  Expanded(
                    child: Align(
                      alignment: Alignment.centerRight,
                      child: FractionallySizedBox(
                        widthFactor: bin.count / peak,
                        child: Container(height: 14, color: gold),
                      ),
                    ),
                  ),
                ],
              ),
            ),
        ],
      ],
    );
  }
}
