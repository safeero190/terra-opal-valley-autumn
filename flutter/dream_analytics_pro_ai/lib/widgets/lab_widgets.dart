import 'package:flutter/material.dart';

const ink = Color(0xFF101410);
const surface = Color(0xFF1A221C);
const fg = Color(0xFFE8EFE6);
const muted = Color(0xFF93A396);
const gold = Color(0xFFC4A574);
const loss = Color(0xFFC46B5A);

String fmt(double value, [int digits = 4]) {
  if (value.isNaN || value.isInfinite) return '—';
  return value.toStringAsFixed(digits);
}

String pct(double value, [int digits = 2]) => '${fmt(value * 100, digits)}%';

List<double> parseSeries(String text) {
  return text
      .split(RegExp(r'[\s,;]+'))
      .map(double.tryParse)
      .whereType<double>()
      .toList();
}

class LabPage extends StatelessWidget {
  const LabPage({required this.title, required this.formula, required this.children, super.key});
  final String title;
  final String formula;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: ink,
      appBar: AppBar(
        backgroundColor: surface,
        foregroundColor: fg,
        title: Text(title),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(formula, textDirection: TextDirection.ltr, style: const TextStyle(color: muted, fontFamily: 'monospace')),
          const SizedBox(height: 16),
          ...children,
        ],
      ),
    );
  }
}

class NumField extends StatelessWidget {
  const NumField({required this.label, required this.value, required this.onChanged, super.key});
  final String label;
  final double value;
  final ValueChanged<double> onChanged;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: TextFormField(
        initialValue: value == value.roundToDouble() ? value.toStringAsFixed(0) : value.toString(),
        keyboardType: const TextInputType.numberWithOptions(decimal: true, signed: true),
        style: const TextStyle(color: fg),
        decoration: InputDecoration(
          labelText: label,
          labelStyle: const TextStyle(color: muted),
          enabledBorder: const OutlineInputBorder(borderSide: BorderSide(color: Color(0xFF2C3830))),
          focusedBorder: const OutlineInputBorder(borderSide: BorderSide(color: gold)),
        ),
        onChanged: (text) {
          final parsed = double.tryParse(text.replaceAll(',', ''));
          if (parsed != null) onChanged(parsed);
        },
      ),
    );
  }
}

class StatTile extends StatelessWidget {
  const StatTile({required this.label, required this.value, this.negative = false, super.key});
  final String label;
  final String value;
  final bool negative;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFF2C3830)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: const TextStyle(color: muted, fontSize: 13)),
          const SizedBox(height: 4),
          Text(
            value,
            textDirection: TextDirection.ltr,
            style: TextStyle(color: negative ? loss : fg, fontSize: 18, fontFeatures: const [FontFeature.tabularFigures()]),
          ),
        ],
      ),
    );
  }
}
