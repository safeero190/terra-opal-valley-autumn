import 'package:flutter/material.dart';

import 'screens/home_screen.dart';

void main() => runApp(const DreamApp());

class DreamApp extends StatelessWidget {
  const DreamApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Dream Analytics Pro AI',
      debugShowCheckedModeBanner: false,
      locale: const Locale('ar'),
      builder: (context, child) => Directionality(
        textDirection: TextDirection.rtl,
        child: child ?? const SizedBox.shrink(),
      ),
      theme: ThemeData(
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF101410),
        colorScheme: const ColorScheme.dark(
          surface: Color(0xFF1A221C),
          primary: Color(0xFFC4A574),
          onPrimary: Color(0xFF1A140C),
          onSurface: Color(0xFFE8EFE6),
          error: Color(0xFFC46B5A),
        ),
        useMaterial3: true,
      ),
      home: const HomeScreen(),
    );
  }
}
