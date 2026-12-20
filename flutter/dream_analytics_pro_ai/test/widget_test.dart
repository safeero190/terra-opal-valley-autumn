import 'package:dream_analytics_pro_ai/main.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('home lists the lab', (tester) async {
    await tester.pumpWidget(const DreamApp());
    expect(find.text('Dream Analytics Pro AI'), findsOneWidget);
    expect(find.text('المحفظة'), findsOneWidget);
    await tester.tap(find.text('كيلي'));
    await tester.pumpAndSettle();
    expect(find.text('كيلي الكامل'), findsOneWidget);
  });
}
