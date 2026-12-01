import '../../../core/formatters/currency_input_formatter.dart';
import 'package:flutter/material.dart';
import '../../../core/formatters/money.dart';
import '../models/expense.dart';

Future<({String name, int cents})?> showEditExpenseDialog(
    BuildContext context, Expense item) async {
  final controller = TextEditingController(
      text: CurrencyInputFormatter.formatCents(item.cents));
  final nameController = TextEditingController(text: item.name);
  final editForm = GlobalKey<FormState>();
  try {
    return await showDialog<({String name, int cents})>(
        context: context,
        builder: (dialogContext) => AlertDialog(
              title: const Text('Editar despesa'),
              content: SingleChildScrollView(
                  child: Form(
                      key: editForm,
                      child: Column(
                          mainAxisSize: MainAxisSize.min,
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            TextFormField(
                                controller: nameController,
                                textCapitalization:
                                    TextCapitalization.sentences,
                                maxLength: 100,
                                decoration: const InputDecoration(
                                    labelText: 'Nome da despesa'),
                                validator: (v) => v == null || v.trim().isEmpty
                                    ? 'Informe o nome da despesa'
                                    : null),
                            const SizedBox(height: 16),
                            TextFormField(
                                controller: controller,
                                autofocus: true,
                                keyboardType: TextInputType.number,
                                inputFormatters: [CurrencyInputFormatter()],
                                decoration: const InputDecoration(
                                    labelText: 'Novo valor',
                                    prefixText: 'R\$ '),
                                validator: (v) => parseCents(v ?? '') == null
                                    ? 'Informe um valor válido maior que zero'
                                    : null),
                          ]))),
              actions: [
                TextButton(
                    onPressed: () => Navigator.pop(dialogContext),
                    child: const Text('Cancelar')),
                FilledButton(
                    onPressed: () {
                      if (editForm.currentState!.validate())
                        Navigator.pop(dialogContext, (
                          name: nameController.text.trim(),
                          cents: parseCents(controller.text)!
                        ));
                    },
                    child: const Text('Salvar'))
              ],
            ));
  } finally {
    // Aguarda o descarte dos campos usados pela rota do diálogo.
    await Future<void>.delayed(const Duration(milliseconds: 300));
    controller.dispose();
    nameController.dispose();
  }
}
