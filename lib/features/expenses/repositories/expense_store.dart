import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../models/expense.dart';

abstract class ExpenseStore {
  Stream<ExpenseSnapshot> watch(String uid);
  Future<void> add(String uid, Expense expense);
  Future<void> updateExpense(String uid, String id, String name, int cents);
  Future<void> remove(String uid, String id);
}

class CloudExpenseStore implements ExpenseStore {
  final FirebaseFirestore db;
  CloudExpenseStore({FirebaseFirestore? firestore})
      : db = firestore ?? FirebaseFirestore.instance;
  void _check(String uid) {
    if (FirebaseAuth.instance.currentUser?.uid != uid)
      throw StateError('Sua sessão mudou. Entre novamente.');
  }

  CollectionReference<Map<String, dynamic>> _collection(String uid) =>
      db.collection('users').doc(uid).collection('expenses');
  @override
  Stream<ExpenseSnapshot> watch(String uid) {
    _check(uid);
    return _collection(uid)
        .snapshots(includeMetadataChanges: true)
        .map((snapshot) {
      final items = snapshot.docs
          .map((d) => Expense.fromJson({...d.data(), 'id': d.id}))
          .toList()
        ..sort((a, b) {
          final compared = a.date.compareTo(b.date);
          return compared == 0 ? a.id.compareTo(b.id) : compared;
        });
      return ExpenseSnapshot(items,
          fromCache: snapshot.metadata.isFromCache,
          pending: snapshot.metadata.hasPendingWrites);
    });
  }

  @override
  Future<void> add(String uid, Expense expense) async {
    _check(uid);
    await _collection(uid).add(expense.toCloud());
  }

  @override
  Future<void> updateExpense(
      String uid, String id, String name, int cents) async {
    _check(uid);
    await _collection(uid).doc(id).update({'name': name, 'cents': cents});
  }

  @override
  Future<void> remove(String uid, String id) async {
    _check(uid);
    await _collection(uid).doc(id).delete();
  }
}
