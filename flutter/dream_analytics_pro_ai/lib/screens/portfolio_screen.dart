import 'package:flutter/material.dart';

import '../data/samples.dart';
import '../engines/math.dart';
import '../engines/portfolio.dart';
import '../widgets/lab_widgets.dart';

class PortfolioScreen extends StatefulWidget {
  const PortfolioScreen({super.key});
  @override
  State<PortfolioScreen> createState() => _PortfolioScreenState();
}

class _PortfolioScreenState extends State<PortfolioScreen> {
  List<double> weights = [1 / 3, 1 / 3, 1 / 3];

  void retarget(int index, double percent) {
    final next = [for (var i = 0; i < weights.length; i++) i == index ? percent / 100 : weights[i]];
    final sum = next.fold<double>(0, (total, weight) => total + weight);
    if (sum <= 0) return;
    setState(() => weights = [for (final weight in next) weight / sum]);
  }

  @override
  Widget build(BuildContext context) {
    String error = '';
    PortfolioResult? result;
    try {
      result = analyzePortfolio(assetReturns, weights);
    } on EngineException catch (caught) {
      error = caught.message;
    }
    return LabPage(
      title: 'المحفظة',
      formula: 'variance = wᵀ Σ w',
      children: [
        for (var i = 0; i < assetNames.length; i++)
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('${assetNames[i]}  ${pct(weights[i], 1)}', style: const TextStyle(color: fg)),
              Slider(
                value: weights[i].clamp(0, 1).toDouble(),
                activeColor: gold,
                onChanged: (value) => retarget(i, value * 100),
              ),
            ],
          ),
        if (error.isNotEmpty) Text(error, style: const TextStyle(color: loss)),
        if (result != null) ...[
          StatTile(label: 'عائد المحفظة الشهري', value: pct(result.expectedReturn)),
          StatTile(label: 'تباين المحفظة', value: fmt(result.variance, 6)),
          StatTile(label: 'انحراف المحفظة', value: pct(result.volatility)),
          const Text('مصفوفة التغاير', style: TextStyle(color: muted)),
          const SizedBox(height: 8),
          _Matrix(matrix: result.covariance, digits: 6),
          const SizedBox(height: 12),
          const Text('مصفوفة الارتباط', style: TextStyle(color: muted)),
          const SizedBox(height: 8),
          _Matrix(matrix: result.correlation, digits: 3),
          const SizedBox(height: 12),
          for (var i = 0; i < result.minimumVarianceWeights.length; i++)
            StatTile(label: 'أقل تباين: ${assetNames[i]}', value: pct(result.minimumVarianceWeights[i], 1)),
          const Text('أوزان أقل تباين غير مقيدة، وقد تكون سالبة.', style: TextStyle(color: muted)),
        ],
      ],
    );
  }
}

class _Matrix extends StatelessWidget {
  const _Matrix({required this.matrix, required this.digits});
  final List<List<double>> matrix;
  final int digits;

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      child: Table(
        defaultColumnWidth: const FixedColumnWidth(96),
        border: TableBorder.all(color: const Color(0xFF2C3830)),
        children: [
          TableRow(children: [
            const SizedBox.shrink(),
            for (final name in assetNames) Padding(padding: const EdgeInsets.all(6), child: Text(name, style: const TextStyle(color: muted))),
          ]),
          for (var i = 0; i < matrix.length; i++)
            TableRow(children: [
              Padding(padding: const EdgeInsets.all(6), child: Text(assetNames[i], style: const TextStyle(color: muted))),
              for (final value in matrix[i])
                Padding(
                  padding: const EdgeInsets.all(6),
                  child: Text(fmt(value, digits), textDirection: TextDirection.ltr, style: const TextStyle(color: fg)),
                ),
            ]),
        ],
      ),
    );
  }
}
