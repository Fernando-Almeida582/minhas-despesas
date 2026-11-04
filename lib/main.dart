import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'app/expense_app.dart';
import 'app/startup_error_app.dart';
import 'features/auth/services/auth_service.dart';
import 'firebase_options.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  try {
    await Firebase.initializeApp(
        options: DefaultFirebaseOptions.currentPlatform);
    await FirebaseAuth.instance.setLanguageCode('pt-BR');
    runApp(ExpenseApp(auth: AuthService()));
  } catch (_) {
    runApp(const StartupErrorApp());
  }
}
