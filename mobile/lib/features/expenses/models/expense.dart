class Expense {
  final String id, name;
  final int cents;
  final DateTime date;
  final DateTime? month;
  DateTime get referenceMonth =>
      DateTime((month ?? date).year, (month ?? date).month);
  const Expense(
      {required this.id,
      required this.name,
      required this.cents,
      required this.date,
      this.month});
  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'cents': cents,
        'date': date.toIso8601String(),
        'month':
            '${referenceMonth.year.toString().padLeft(4, '0')}-${referenceMonth.month.toString().padLeft(2, '0')}'
      };
  Map<String, dynamic> toCloud() =>
      Map<String, dynamic>.from(toJson())..remove('id');
  factory Expense.fromJson(Map<String, dynamic> json) {
    final cents = json['cents'] as int;
    if (cents <= 0) throw const FormatException('Valor inválido');
    return Expense(
        id: json['id'] as String,
        name: json['name'] as String,
        cents: cents,
        date: DateTime.parse(json['date'] as String),
        month: json['month'] == null
            ? null
            : DateTime.parse((json['month'] as String).length == 7
                ? '${json['month']}-01'
                : json['month'] as String));
  }
}

class ExpenseSnapshot {
  final List<Expense> items;
  final bool fromCache, pending;
  const ExpenseSnapshot(this.items,
      {this.fromCache = false, this.pending = false});
}
