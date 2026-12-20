import 'package:flutter/material.dart';

import '../data/samples.dart';
import '../engines/math.dart';
import '../engines/risk.dart';
import '../widgets/lab_widgets.dart';

class RiskScreen extends StatefulWidget {
  const RiskScreen({super.key});
  @override
  State<RiskScreen> createState() => _RiskScreenState();
}

class _RiskScreenState extends State<RiskScreen> {
  double alpha = 0.05;
  late final TextEditingController prices = TextEditingController(text: samplePrices.join(', '));

  @override
  void dispose() {
    prices.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    String error = '';
    RiskResult? result;
    final series = parseSeries(prices.text);
    try {
      if (series.length < 2) {
        error = 'يلزم سعران على الأقل.';
      } else {
        result = riskReport(returnsFromPrices(series), alpha: alpha);
      }
    } on EngineException catch (caught) {
      error = caught.message;
    }
    return LabPage(
      title: 'المخاطر',
      formula: 'VaR و CVaR على الذيل الأيسر',
      children: [
        TextField(
          controller: prices,
          minLines: 2,
          maxLines: 4,
          style: const TextStyle(color: fg),
          decoration: const InputDecoration(labelText: 'الأسعار مفصولة بفاصلة', labelStyle: TextStyle(color: muted)),
          onChanged: (_) => setState(() {}),
        ),
        const SizedBox(height: 12),
        NumField(label: 'مستوى الذيل', value: alpha, onChanged: (v) => setState(() => alpha = v)),
        if (error.isNotEmpty) Text(error, style: const TextStyle(color: loss)),
        if (result != null) ...[
          StatTile(label: 'متوسط العائد الشهري', value: pct(result.meanReturn)),
          StatTile(label: 'تقلب سنوي', value: pct(result.annualizedVolatility)),
          StatTile(label: 'شارب', value: fmt(result.sharpe, 2)),
          StatTile(label: 'سورتينو', value: fmt(result.sortino, 2)),
          StatTile(label: 'VaR تاريخي', value: pct(result.historicalVar), negative: true),
          StatTile(label: 'VaR معلمي', value: pct(result.parametricVar), negative: true),
          StatTile(label: 'CVaR', value: pct(result.cvar), negative: true),
          StatTile(label: 'أقصى تراجع', value: pct(result.maxDrawdown), negative: true),
        ],
      ],
    );
  }
}
