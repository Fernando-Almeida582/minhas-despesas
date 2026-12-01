import 'package:despesas_flutter/features/auth/screens/auth_page.dart';
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:despesas_flutter/features/auth/controllers/auth_controller.dart';
import 'package:despesas_flutter/features/auth/services/auth_service.dart';
import 'package:despesas_flutter/features/expenses/controllers/expense_controller.dart';
import 'package:despesas_flutter/features/expenses/controllers/home_controller.dart';
import 'package:despesas_flutter/features/expenses/models/expense.dart';
import 'package:despesas_flutter/features/expenses/widgets/edit_expense_dialog.dart';
import 'expense_test.dart' show MemoryStore;

class FakeAuthService implements AuthService {
  int googleCalls = 0;
  Completer<void>? pendingGoogle;
  @override
  Future<void> google() async {
    googleCalls++;
    await pendingGoogle?.future;
  }

  @override
  Future<void> reset(String email) async {}
  @override
  Future<void> logout() async {
    throw StateError('Falha ao sair');
  }

  @override
  dynamic noSuchMethod(Invocation invocation) => super.noSuchMethod(invocation);
}

void main() {
  for (final entry in [
    ('Não tem conta? Cadastre-se', 'Crie sua conta'),
    ('Esqueci minha senha', 'Recuperar senha'),
  ]) {
    testWidgets('Voltar retorna de ${entry.$2} ao login', (tester) async {
      await tester
          .pumpWidget(MaterialApp(home: AuthPage(auth: FakeAuthService())));
      expect(
          tester
              .widget<PopScope<Object?>>(find.byType(PopScope<Object?>))
              .canPop,
          isTrue);
      await tester.ensureVisible(find.text(entry.$1));
      await tester.tap(find.text(entry.$1));
      await tester.pumpAndSettle();
      expect(find.text(entry.$2), findsOneWidget);
      expect(
          tester
              .widget<PopScope<Object?>>(find.byType(PopScope<Object?>))
              .canPop,
          isFalse);
      await tester.binding.handlePopRoute();
      await tester.pumpAndSettle();
      expect(find.text('Bem-vindo de volta'), findsOneWidget);
      expect(find.text(entry.$2), findsNothing);
      expect(
          tester
              .widget<PopScope<Object?>>(find.byType(PopScope<Object?>))
              .canPop,
          isTrue);
    });
  }

  testWidgets('recuperação de senha valida o formulário e informa o resultado',
      (tester) async {
    final controller = AuthController(FakeAuthService());
    await tester.pumpWidget(MaterialApp(
        home: Scaffold(
            body: Form(
                key: controller.form,
                child: TextFormField(controller: controller.email)))));
    controller.change(AuthMode.reset);
    controller.email.text = 'teste@example.com';
    await controller.submit();
    expect(controller.message, contains('instruções por e-mail'));
    expect(controller.busy, isFalse);
    await tester.pumpWidget(const SizedBox());
    controller.dispose();
  });

  test('autenticação impede ações duplicadas e ignora conclusão após descarte',
      () async {
    final auth = FakeAuthService()..pendingGoogle = Completer<void>();
    final controller = AuthController(auth);
    final pending = controller.act(auth.google);
    await controller.act(auth.google);
    expect(auth.googleCalls, 1);
    controller.dispose();
    auth.pendingGoogle!.complete();
    await pending;
  });

  test(
      'controller da tela seleciona mês, respeita limites e relata falha ao sair',
      () async {
    final expenses = ExpenseCubit('a', MemoryStore());
    final controller = HomeController(FakeAuthService(), expenses);
    controller.selectMonth(DateTime(2026, 12));
    controller.moveMonth(1);
    expect(controller.selectedMonth, DateTime(2027, 1));
    controller.selectMonth(DateTime(1900, 1));
    controller.moveMonth(-1);
    expect(controller.selectedMonth, DateTime(1900, 1));
    controller.selectMonth(DateTime(2100, 12));
    controller.moveMonth(1);
    expect(controller.selectedMonth, DateTime(2100, 12));
    await controller.logout();
    expect(controller.leaving, isFalse);
    expect(controller.message, 'Falha ao sair');
    controller.dispose();
    await expenses.close();
  });

  testWidgets('diálogo edita nome e valor e rejeita nome vazio',
      (tester) async {
    ({String name, int cents})? result;
    await tester.pumpWidget(MaterialApp(
        home: Builder(
            builder: (context) => Scaffold(
                body: TextButton(
                    onPressed: () async {
                      result = await showEditExpenseDialog(
                          context,
                          Expense(
                              id: '1',
                              name: 'Mercado',
                              cents: 1000,
                              date: DateTime(2026)));
                    },
                    child: const Text('Editar'))))));
    await tester.tap(find.text('Editar'));
    await tester.pumpAndSettle();
    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), '  ');
    await tester.tap(find.text('Salvar'));
    await tester.pumpAndSettle();
    expect(find.text('Informe o nome da despesa'), findsOneWidget);
    await tester.enterText(fields.at(0), ' Supermercado ');
    await tester.enterText(fields.at(1), '25,50');
    await tester.tap(find.text('Salvar'));
    await tester.pumpAndSettle();
    expect(result, (name: 'Supermercado', cents: 2550));
  });
}
