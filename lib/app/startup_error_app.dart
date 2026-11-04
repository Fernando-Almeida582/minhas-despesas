import 'package:flutter/material.dart';
import '../core/theme/app_theme.dart';

class StartupErrorApp extends StatelessWidget {
  const StartupErrorApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
      home: Scaffold(
          body: SafeArea(
              child: Center(
                  child: Padding(
                      padding: const EdgeInsets.all(28),
                      child: Column(mainAxisSize: MainAxisSize.min, children: [
                        const Icon(Icons.settings_outlined,
                            size: 48, color: green),
                        const SizedBox(height: 20),
                        const Text('Não foi possível iniciar o Firebase.',
                            textAlign: TextAlign.center),
                        const SizedBox(height: 10),
                        const Text(
                            'Confira a configuração Android/iOS e reinicie o aplicativo.',
                            textAlign: TextAlign.center),
                      ]))))));
}
