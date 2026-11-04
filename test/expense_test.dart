import 'dart:async';
import 'package:flutter_test/flutter_test.dart';
import 'package:despesas_flutter/core/formatters/money.dart';
import 'package:despesas_flutter/features/expenses/models/expense.dart';
import 'package:despesas_flutter/features/expenses/repositories/expense_store.dart';
import 'package:despesas_flutter/features/expenses/controllers/expense_controller.dart';

class MemoryStore implements ExpenseStore {
  final values = <String, List<Expense>>{};
  final channels = <String, StreamController<ExpenseSnapshot>>{};
  bool fail = false;
  void notify(String uid) =>
      channels[uid]?.add(ExpenseSnapshot(List.of(values[uid] ?? [])));
  @override
  Stream<ExpenseSnapshot> watch(String uid) =>
      Stream<ExpenseSnapshot>.multi((sink) {
        final channel = channels.putIfAbsent(
            uid, () => StreamController<ExpenseSnapshot>.broadcast(sync: true));
        final subscription =
            channel.stream.listen(sink.addSync, onError: sink.addErrorSync);
        sink.addSync(ExpenseSnapshot(List.of(values[uid] ?? [])));
        sink.onCancel = subscription.cancel;
      });
  void check() {
    if (fail) throw Exception('Falha simulada');
  }

  @override
  Future<void> add(String uid, Expense expense) async {
    check();
    values[uid] = [...(values[uid] ?? []), expense];
    notify(uid);
  }

  @override
  Future<void> updateExpense(
      String uid, String id, String name, int cents) async {
    check();
    values[uid] = (values[uid] ?? [])
        .map((e) => e.id == id
            ? Expense(
                id: e.id,
                name: name,
                date: e.date,
                month: e.month,
                cents: cents)
            : e)
        .toList();
    notify(uid);
  }

  @override
  Future<void> remove(String uid, String id) async {
    check();
    values[uid] = (values[uid] ?? []).where((e) => e.id != id).toList();
    notify(uid);
  }
}

void main() {
  test('interpreta reais em centavos sem arredondamento binário', () {
    expect(parseCents('1.234,56'), 123456);
    expect(parseCents('0,10'), 10);
    expect(parseCents('125.50'), 12550);
    expect(parseCents('R\$ 42,5'), 4250);
    for (final invalid in ['0', '-1', '1,234', '1.2.3', '', 'NaN']) {
      expect(parseCents(invalid), isNull, reason: invalid);
    }
  });
  test('soma, exclusão e separação por usuário', () async {
    final store = MemoryStore();
    final first = ExpenseCubit('a', store), second = ExpenseCubit('b', store);
    await first.load();
    await second.load();
    expect(await first.add('Mercado', 12550), isTrue);
    await Future<void>.delayed(const Duration(milliseconds: 1));
    expect(await first.add('Transporte', 10), isTrue);
    expect(first.state.total, 12560);
    expect(second.state.items, isEmpty);
    await first.remove(first.state.items.first.id);
    expect(first.state.total, 10);
    await first.close();
    await second.close();
  });
  test('edição atualiza nome e total e preserva id e data', () async {
    final store = MemoryStore();
    final cubit = ExpenseCubit('a', store);
    await cubit.load();
    await cubit.add('Mercado', 12550);
    final before = cubit.state.items.single;
    expect(await cubit.updateExpense(before.id, '  Supermercado  ', 20000),
        isTrue);
    expect(cubit.state.total, 20000);
    expect(cubit.state.items.single.id, before.id);
    expect(cubit.state.items.single.name, 'Supermercado');
    expect(await cubit.updateExpense(before.id, '   ', 20000), isFalse);
    expect(await cubit.updateExpense(before.id, 'a' * 101, 20000), isFalse);
    expect(cubit.state.items.single.date, before.date);
    expect(
        await cubit.updateExpense(before.id, '  Supermercado  ', 0), isFalse);
    store.fail = true;
    expect(await cubit.updateExpense(before.id, '  Supermercado  ', 30000),
        isFalse);
    expect(cubit.state.total, 20000);
    await cubit.close();
  });
  test('meses passados e futuros têm totais independentes', () async {
    final store = MemoryStore();
    final cubit = ExpenseCubit('a', store);
    await cubit.load();
    await cubit.add('Dezembro', 1000, month: DateTime(2025, 12));
    await cubit.add('Janeiro', 3000, month: DateTime(2027, 1));
    expect(cubit.state.totalForMonth(DateTime(2025, 12)), 1000);
    expect(cubit.state.totalForMonth(DateTime(2027, 1)), 3000);
    expect(cubit.state.totalForMonth(DateTime(2026, 1)), 0);
    final old = cubit.state.forMonth(DateTime(2025, 12)).single;
    await cubit.updateExpense(old.id, old.name, 1500);
    expect(cubit.state.totalForMonth(DateTime(2025, 12)), 1500);
    expect(cubit.state.totalForMonth(DateTime(2027, 1)), 3000);
    final restored = Expense.fromJson(cubit.state.items.first.toJson());
    expect(restored.referenceMonth, DateTime(2025, 12));
    await cubit.close();
  });
  test('lançamento antigo usa mês da data original', () {
    final expense = Expense.fromJson({
      'id': 'old',
      'name': 'Antigo',
      'cents': 1000,
      'date': '2025-12-20T10:00:00.000'
    });
    expect(expense.referenceMonth, DateTime(2025, 12));
    expect(
        Expense.fromJson(expense.toJson()).referenceMonth, DateTime(2025, 12));
  });
  test('falha ao gravar preserva os lançamentos anteriores', () async {
    final store = MemoryStore();
    final cubit = ExpenseCubit('a', store);
    await cubit.load();
    await cubit.add('Academia', 12000);
    store.fail = true;
    expect(await cubit.add('Gasolina', 60000), isFalse);
    expect(cubit.state.total, 12000);
    expect(cubit.state.error, isNotNull);
    expect(cubit.state.busy, isFalse);
    await cubit.close();
  });
}
