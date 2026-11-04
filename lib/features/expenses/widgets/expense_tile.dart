import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../../core/formatters/money.dart';
import '../models/expense.dart';

class ExpenseTile extends StatelessWidget {
  final Expense item;
  final VoidCallback? onEdit, onDelete;
  const ExpenseTile(
      {super.key, required this.item, this.onEdit, this.onDelete});
  @override
  Widget build(BuildContext context) => Card(
      child: ListTile(
          title: Text(item.name, maxLines: 2, overflow: TextOverflow.ellipsis),
          subtitle: Text(
              'Registrado em ${DateFormat('dd/MM/yyyy').format(item.date)}'),
          trailing: Row(mainAxisSize: MainAxisSize.min, children: [
            Text(money(item.cents)),
            IconButton(
                tooltip: 'Editar ${item.name}',
                onPressed: onEdit,
                icon: const Icon(Icons.edit_outlined)),
            IconButton(
                tooltip: 'Excluir ${item.name}',
                onPressed: onDelete,
                icon: const Icon(Icons.delete_outline))
          ])));
}

Future<bool> confirmExpenseDeletion(BuildContext context, Expense item) async =>
    await showDialog<bool>(
        context: context,
        builder: (dialogContext) => AlertDialog(
                title: const Text('Excluir despesa?'),
                content: Text('${item.name} • ${money(item.cents)}'),
                actions: [
                  TextButton(
                      onPressed: () => Navigator.pop(dialogContext, false),
                      child: const Text('Cancelar')),
                  TextButton(
                      onPressed: () => Navigator.pop(dialogContext, true),
                      child: const Text('Excluir'))
                ])) ??
    false;
