import 'package:flutter/material.dart';

import '../engines/expected_value.dart';
import '../engines/math.dart';
import '../widgets/lab_widgets.dart';

class ExpectedValueScreen extends StatefulWidget {
  const ExpectedValueScreen({super.key});
  @override
  State<ExpectedValueScreen> createState() => _ExpectedValueScreenState();
}

class _ExpectedValueScreenState extends State<ExpectedValueScreen> {
  List<Outcome> rows = const [
    Outcome(label: 'ربح قوي', probability: 0.25, payoff: 120),
    Outcome(label: 'ربح محدود', probability: 0.35, payoff: 40),
    Outcome(label: 'خسارة', probability: 0.4, payoff: -50),
  ];

  @override
  Widget build(BuildContext context) {
    String error = '';
    ExpectedValueResult? result;
    try {
      result = expectedValue(rows, normalize: true);
    } on EngineException catch (caught) {
      error = caught.message;
    }
    return LabPage(
      title: 'القيمة المتوقعة',
      formula: 'E[X] = Σ p x',
      children: [
        for (var i = 0; i < rows.length; i++) ...[
          NumField(
            label: 'احتمال ${rows[i].label}',
            value: rows[i].probability,
            onChanged: (v) => setState(() {
              rows = [...rows];
              rows[i] = rows[i].copy(probability: v);
            }),
          ),
          NumField(
            label: 'عائد ${rows[i].label}',
            value: rows[i].payoff,
            onChanged: (v) => setState(() {
              rows = [...rows];
              rows[i] = rows[i].copy(payoff: v);
            }),
          ),
        ],
        if (error.isNotEmpty) Text(error, style: const TextStyle(color: loss)),
        if (result != null) ...[
          StatTile(label: 'القيمة المتوقعة', value: fmt(result.expected, 2), negative: result.expected < 0),
          StatTile(label: 'التباين', value: fmt(result.variance, 2)),
          StatTile(label: 'الانحراف', value: fmt(result.stdev, 2)),
          if (result.normalized) const Text('عُدّلت الاحتمالات ليجمع مجموعها إلى 1.', style: TextStyle(color: muted)),
        ],
      ],
    );
  }
}
