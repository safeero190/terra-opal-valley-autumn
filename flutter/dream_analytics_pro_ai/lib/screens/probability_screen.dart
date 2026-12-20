import 'package:flutter/material.dart';

import '../engines/math.dart';
import '../engines/probability.dart';
import '../widgets/lab_widgets.dart';

class ProbabilityScreen extends StatefulWidget {
  const ProbabilityScreen({super.key});
  @override
  State<ProbabilityScreen> createState() => _ProbabilityScreenState();
}

class _ProbabilityScreenState extends State<ProbabilityScreen> {
  double prior = 0.35;
  double likelihood = 0.8;
  double falsePositive = 0.15;
  double left = 0.4;
  double right = 0.25;
  double trials = 20;
  double successes = 12;
  double chance = 0.55;
  double mu = 0;
  double sigma = 1;
  double x = 1.2;

  @override
  Widget build(BuildContext context) {
    final posterior = bayes(prior, likelihood, falsePositive);
    final both = left * right;
    final n = trials.round();
    final k = successes.round();
    return LabPage(
      title: 'الاحتمال',
      formula: 'P(H|E) = P(E|H) P(H) / P(E)',
      children: [
        NumField(label: 'الاحتمال القبلي P(H)', value: prior, onChanged: (v) => setState(() => prior = v)),
        NumField(label: 'P(دليل | الفرض)', value: likelihood, onChanged: (v) => setState(() => likelihood = v)),
        NumField(label: 'P(دليل | نفي الفرض)', value: falsePositive, onChanged: (v) => setState(() => falsePositive = v)),
        StatTile(label: 'P(الدليل)', value: fmt(posterior.evidence)),
        StatTile(label: 'الاحتمال البعدي', value: pct(posterior.posterior)),
        NumField(label: 'P(A)', value: left, onChanged: (v) => setState(() => left = v)),
        NumField(label: 'P(B) مستقل', value: right, onChanged: (v) => setState(() => right = v)),
        StatTile(label: 'التقاطع', value: pct(both)),
        StatTile(label: 'الاتحاد', value: pct(unionProb(left, right, both))),
        NumField(label: 'عدد المحاولات', value: trials, onChanged: (v) => setState(() => trials = v)),
        NumField(label: 'عدد النجاحات', value: successes, onChanged: (v) => setState(() => successes = v)),
        NumField(label: 'احتمال النجاح', value: chance, onChanged: (v) => setState(() => chance = v)),
        StatTile(label: 'كثافة ثنائي الحد', value: pct(binomialPmf(n, k, chance))),
        StatTile(label: 'التراكمي', value: pct(binomialCdf(n, k, chance))),
        NumField(label: 'متوسط الطبيعي', value: mu, onChanged: (v) => setState(() => mu = v)),
        NumField(label: 'الانحراف', value: sigma, onChanged: (v) => setState(() => sigma = v)),
        NumField(label: 'القيمة x', value: x, onChanged: (v) => setState(() => x = v)),
        StatTile(label: 'P(X ≤ x)', value: pct(normalCdf(x, mu, sigma))),
      ],
    );
  }
}
