import 'package:flutter/material.dart';

import '../data/samples.dart';
import '../engines/backtest.dart';
import '../widgets/lab_widgets.dart';

class BacktestScreen extends StatefulWidget {
  const BacktestScreen({super.key});
  @override
  State<BacktestScreen> createState() => _BacktestScreenState();
}

class _BacktestScreenState extends State<BacktestScreen> {
  double fast = 3;
  double slow = 8;
  late final TextEditingController prices = TextEditingController(text: samplePrices.join(', '));

  @override
  void dispose() {
    prices.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final series = parseSeries(prices.text);
    final result = series.length < 4
        ? null
        : backtestMovingAverage(
            series,
            fast.round().clamp(1, 30).toInt(),
            slow.round().clamp(1, 30).toInt(),
          );
    return LabPage(
      title: 'الاختبار التاريخي',
      formula: 'شراء إذا كان المتوسط السريع أعلى من البطيء عند إغلاق الفترة السابقة',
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
        NumField(label: 'نافذة سريعة', value: fast, onChanged: (v) => setState(() => fast = v)),
        NumField(label: 'نافذة بطيئة', value: slow, onChanged: (v) => setState(() => slow = v)),
        if (result == null) const Text('يلزم أربعة أسعار على الأقل.', style: TextStyle(color: loss)),
        if (result != null) ...[
          StatTile(label: 'عائد الاستراتيجية', value: pct(result.totalReturn), negative: result.totalReturn < 0),
          StatTile(label: 'الشراء والاحتفاظ', value: pct(result.buyHoldReturn)),
          StatTile(label: 'أقصى تراجع', value: pct(result.maxDrawdown), negative: true),
          StatTile(label: 'شارب سنوي', value: fmt(result.sharpe, 2)),
          StatTile(label: 'معدل الفوز داخل السوق', value: pct(result.winRate)),
          StatTile(label: 'مرات الدخول', value: result.trades.toString()),
        ],
      ],
    );
  }
}
