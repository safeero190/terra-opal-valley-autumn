import 'package:flutter/material.dart';

import '../engines/kelly.dart';
import '../engines/math.dart';
import '../widgets/lab_widgets.dart';

class KellyScreen extends StatefulWidget {
  const KellyScreen({super.key});
  @override
  State<KellyScreen> createState() => _KellyScreenState();
}

class _KellyScreenState extends State<KellyScreen> {
  double probability = 0.56;
  double netOdds = 1.2;
  double bankroll = 10000;
  double fraction = 0.5;
  double excess = 0.06;
  double variance = 0.04;

  @override
  Widget build(BuildContext context) {
    String error = '';
    KellyBinary? result;
    try {
      result = fractionalKelly(
        probability: probability,
        netOdds: netOdds,
        fractionOfKelly: fraction,
        bankroll: bankroll,
      );
    } on EngineException catch (caught) {
      error = caught.message;
    }
    return LabPage(
      title: 'كيلي',
      formula: 'f* = (b p - q) / b',
      children: [
        NumField(label: 'احتمال الربح', value: probability, onChanged: (v) => setState(() => probability = v)),
        NumField(label: 'العائد الصافي لكل وحدة', value: netOdds, onChanged: (v) => setState(() => netOdds = v)),
        NumField(label: 'رأس المال', value: bankroll, onChanged: (v) => setState(() => bankroll = v)),
        NumField(label: 'كسر كيلي', value: fraction, onChanged: (v) => setState(() => fraction = v)),
        if (error.isNotEmpty) Text(error, style: const TextStyle(color: loss)),
        if (result != null) ...[
          StatTile(label: 'كيلي الكامل', value: pct(result.full), negative: !result.hasEdge),
          StatTile(label: 'الحصة المستخدمة', value: pct(result.used)),
          StatTile(label: 'مبلغ المركز', value: fmt(result.stake, 2)),
          StatTile(label: 'النمو اللوغاريتمي', value: fmt(result.growth, 4)),
          if (!result.hasEdge) const Text('لا أفضلية. الحصة العملية صفر.', style: TextStyle(color: loss)),
          for (final part in const [0.25, 0.5, 1.0])
            StatTile(
              label: 'نمو عند ${(part * 100).toStringAsFixed(0)}% من كيلي',
              value: fmt(
                logGrowth(
                  probability,
                  netOdds,
                  (result.full > 0 ? result.full * part : 0).clamp(0, 0.999).toDouble(),
                ),
                4,
              ),
            ),
        ],
        NumField(label: 'عائد فائض مستمر', value: excess, onChanged: (v) => setState(() => excess = v)),
        NumField(label: 'تباين العائد', value: variance, onChanged: (v) => setState(() => variance = v)),
        StatTile(label: 'كيلي المستمر', value: fmt(continuousKelly(excess, variance), 3)),
      ],
    );
  }
}
