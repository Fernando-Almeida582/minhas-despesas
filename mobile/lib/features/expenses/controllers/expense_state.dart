import '../models/expense.dart';

class ExpenseState {
  final List<Expense> items;
  final bool busy, ready, fromCache, pending, loading;
  final String? error;
  const ExpenseState(
      {this.items = const [],
      this.busy = false,
      this.loading = false,
      this.ready = false,
      this.fromCache = false,
      this.pending = false,
      this.error});
  ExpenseState copyWith(
          {List<Expense>? items,
          bool? busy,
          bool? loading,
          bool? ready,
          bool? fromCache,
          bool? pending,
          String? error}) =>
      ExpenseState(
          items: items ?? this.items,
          busy: busy ?? this.busy,
          loading: loading ?? this.loading,
          ready: ready ?? this.ready,
          fromCache: fromCache ?? this.fromCache,
          pending: pending ?? this.pending,
          error: error);
  List<Expense> forMonth(DateTime month) => items
      .where((e) =>
          e.referenceMonth.year == month.year &&
          e.referenceMonth.month == month.month)
      .toList(growable: false);
  int totalForMonth(DateTime month) =>
      forMonth(month).fold(0, (sum, item) => sum + item.cents);
  int get total => items.fold(0, (sum, item) => sum + item.cents);
}
