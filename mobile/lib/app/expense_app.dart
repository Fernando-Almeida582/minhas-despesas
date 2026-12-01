import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../core/theme/app_theme.dart';
import '../features/auth/services/auth_service.dart';
import '../features/auth/screens/auth_page.dart';
import '../features/expenses/screens/home_page.dart';
import '../features/expenses/controllers/expense_controller.dart';
import '../features/expenses/repositories/expense_store.dart';

class ExpenseApp extends StatelessWidget {
  final AuthService auth;
  const ExpenseApp({super.key, required this.auth});
  @override
  Widget build(BuildContext context) => MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Minhas despesas',
      locale: const Locale('pt', 'BR'),
      supportedLocales: const [Locale('pt', 'BR')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      theme: buildAppTheme(),
      home: StreamBuilder<User?>(
          stream: auth.firebase.authStateChanges(),
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting)
              return const Scaffold(
                  body: Center(child: CircularProgressIndicator()));
            if (snapshot.hasError)
              return const Scaffold(
                  body: Center(
                      child: Text(
                          'Não foi possível verificar sua sessão. Reinicie o app.')));
            final user = snapshot.data;
            if (user == null) return AuthPage(auth: auth);
            return BlocProvider(
                key: ValueKey(user.uid),
                create: (_) =>
                    ExpenseCubit(user.uid, CloudExpenseStore())..load(),
                child: HomePage(auth: auth, user: user));
          }));
}
