import 'expense_state.dart';
export 'expense_state.dart';
import 'dart:async';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../models/expense.dart';
import '../repositories/expense_store.dart';

class ExpenseCubit extends Cubit<ExpenseState> {
  final String uid;
  final ExpenseStore store;
  StreamSubscription<ExpenseSnapshot>? _subscription;
  ExpenseCubit(this.uid, this.store) : super(const ExpenseState());
  Future<void> load() async {
    if (state.busy) return;
    emit(state.copyWith(loading: true, ready: false));
    await _subscription?.cancel();
    if (isClosed) return;
    final first = Completer<void>();
    try {
      _subscription = store.watch(uid).listen((snapshot) {
        if (isClosed) return;
        emit(state.copyWith(
            items: List.unmodifiable(snapshot.items),
            ready: true,
            loading: false,
            fromCache: snapshot.fromCache,
            pending: snapshot.pending));
        if (!first.isCompleted) first.complete();
      }, onError: (Object error) {
        if (!isClosed)
          emit(state.copyWith(
              loading: false,
              ready: false,
              error:
                  'Não foi possível ler o Firestore. Confira a conexão, o banco (default) e as regras de acesso.'));
        if (!first.isCompleted) first.complete();
      });
      await first.future;
    } catch (_) {
      if (!isClosed)
        emit(state.copyWith(
            loading: false,
            ready: false,
            error: 'Não foi possível iniciar a conexão com o Firestore.'));
    }
  }

  Future<bool> add(String name, int cents, {DateTime? month}) async {
    if (name.trim().isEmpty ||
        name.trim().length > 100 ||
        cents <= 0 ||
        cents > 99999999999) return false;
    final now = DateTime.now();
    return _mutate(() => store.add(
        uid,
        Expense(
            id: '${now.microsecondsSinceEpoch}',
            name: name.trim(),
            cents: cents,
            date: now,
            month: month)));
  }

  Future<bool> updateExpense(String id, String name, int cents) async {
    if (name.trim().isEmpty ||
        name.trim().length > 100 ||
        cents <= 0 ||
        cents > 99999999999 ||
        !state.items.any((e) => e.id == id)) return false;
    return _mutate(() => store.updateExpense(uid, id, name.trim(), cents));
  }

  Future<bool> remove(String id) => _mutate(() => store.remove(uid, id));
  Future<bool> _mutate(Future<void> Function() action) async {
    if (state.busy || isClosed) return false;
    emit(state.copyWith(busy: true));
    try {
      await action();
      if (!isClosed) emit(state.copyWith(busy: false));
      return true;
    } catch (_) {
      if (!isClosed)
        emit(state.copyWith(
            busy: false,
            error:
                'A alteração não foi confirmada. Confira sua conexão e as regras do Firestore.'));
      return false;
    }
  }

  @override
  Future<void> close() async {
    await _subscription?.cancel();
    return super.close();
  }
}
