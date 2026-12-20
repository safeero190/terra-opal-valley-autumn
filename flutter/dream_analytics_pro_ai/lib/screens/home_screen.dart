import 'package:flutter/material.dart';

import '../widgets/lab_widgets.dart';
import 'backtest_screen.dart';
import 'expected_value_screen.dart';
import 'kelly_screen.dart';
import 'monte_carlo_screen.dart';
import 'portfolio_screen.dart';
import 'probability_screen.dart';
import 'risk_screen.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final items = <_LabLink>[
      _LabLink('الاحتمال', 'بايز، الاتحاد، ثنائي الحد، والتوزيع الطبيعي', const ProbabilityScreen()),
      _LabLink('القيمة المتوقعة', 'المتوسط الموزون والتباين', const ExpectedValueScreen()),
      _LabLink('مونت كارلو', 'مسارات سعر وتوزيع النهاية', const MonteCarloScreen()),
      _LabLink('الاختبار التاريخي', 'تقاطع متوسطين بلا نظر إلى المستقبل', const BacktestScreen()),
      _LabLink('المخاطر', 'VaR و CVaR وشارب وسورتينو', const RiskScreen()),
      _LabLink('كيلي', 'حصة رأس المال التي تعظّم النمو', const KellyScreen()),
      _LabLink('المحفظة', 'مصفوفة التغاير والارتباط', const PortfolioScreen()),
    ];

    return Scaffold(
      backgroundColor: ink,
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 28, 16, 24),
        children: [
          const Text('DA', style: TextStyle(color: gold, fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          const Text('Dream Analytics Pro AI', style: TextStyle(color: fg, fontSize: 26, fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          const Text(
            'سبعة محركات للقرار الكمّي. الأرقام تُحسب في الجهاز، وليست توصية بيع أو شراء.',
            style: TextStyle(color: muted, height: 1.5),
          ),
          const SizedBox(height: 16),
          for (final item in items)
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Material(
                color: surface,
                borderRadius: BorderRadius.circular(12),
                child: ListTile(
                  title: Text(item.title, style: const TextStyle(color: fg)),
                  subtitle: Text(item.subtitle, style: const TextStyle(color: muted)),
                  trailing: const Icon(Icons.chevron_left, color: gold),
                  onTap: () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => item.page)),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _LabLink {
  const _LabLink(this.title, this.subtitle, this.page);
  final String title;
  final String subtitle;
  final Widget page;
}
