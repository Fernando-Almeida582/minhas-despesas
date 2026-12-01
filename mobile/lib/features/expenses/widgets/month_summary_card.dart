import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/formatters/money.dart';

class MonthSummaryCard extends StatelessWidget {
  final int total, count;

  const MonthSummaryCard({super.key, required this.total, required this.count});

  @override
  Widget build(BuildContext context) => Container(
      padding: const EdgeInsets.all(24),
      decoration:
          BoxDecoration(color: green, borderRadius: BorderRadius.circular(20)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('TOTAL DO MÊS', style: TextStyle(color: Colors.white70)),
        const SizedBox(height: 12),
        Semantics(
            liveRegion: true,
            child: Text(money(total),
                style: const TextStyle(
                    color: Colors.white,
                    fontSize: 36,
                    fontWeight: FontWeight.w600))),
        const SizedBox(height: 12),
        Text(count == 1 ? '1 despesa nesse mês' : '$count despesas nesse mês',
            style: const TextStyle(color: Colors.white70))
      ]));
}
