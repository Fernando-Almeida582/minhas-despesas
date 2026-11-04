import 'package:flutter/material.dart';
import '../../auth/services/auth_service.dart';
import '../../../core/formatters/money.dart';
import 'expense_controller.dart';

class HomeController extends ChangeNotifier {
  final AuthService auth;
  final ExpenseCubit expenses;
  HomeController(this.auth, this.expenses);
  final form = GlobalKey<FormState>();
  final name = TextEditingController(), amount = TextEditingController();
  bool leaving = false;
  DateTime selectedMonth = DateTime(DateTime.now().year, DateTime.now().month);
  String? message;
  bool _disposed = false;
  bool get mounted => !_disposed;
  void _update(VoidCallback action) {
    if (!mounted) return;
    action();
    notifyListeners();
  }

  void selectMonth(DateTime month) => _update(() => selectedMonth = month);
  @override
  void dispose() {
    _disposed = true;
    name.dispose();
    amount.dispose();
    super.dispose();
  }

  Future<bool> updateExpense(String id, String name, int cents) =>
      expenses.updateExpense(id, name, cents);
  Future<bool> removeExpense(String id) => expenses.remove(id);
  Future<void> logout() async {
    if (leaving || !mounted) return;
    message = null;
    _update(() => leaving = true);
    try {
      await auth.logout();
    } catch (e) {
      if (mounted) message = authMessage(e);
    } finally {
      if (mounted) _update(() => leaving = false);
    }
  }

  void moveMonth(int offset) {
    final next = DateTime(selectedMonth.year, selectedMonth.month + offset);
    if (next.year >= 1900 && next.year <= 2100)
      _update(() => selectedMonth = next);
  }

  Future<bool> addExpense() async {
    if (!form.currentState!.validate()) return false;
    final submittedName = name.text, submittedAmount = amount.text;
    final ok = await expenses.add(submittedName, parseCents(submittedAmount)!,
        month: selectedMonth);
    if (ok &&
        mounted &&
        name.text == submittedName &&
        amount.text == submittedAmount) {
      name.clear();
      amount.clear();
      return true;
    }
    return false;
  }
}
