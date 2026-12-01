import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

Future<DateTime?> showMonthPickerDialog(
    BuildContext context, DateTime selectedMonth) async {
  int year = selectedMonth.year, month = selectedMonth.month;
  final pickerForm = GlobalKey<FormState>();
  return showDialog<DateTime>(
      context: context,
      builder: (dialogContext) => AlertDialog(
              title: const Text('Selecionar mês e ano'),
              content: Form(
                  key: pickerForm,
                  child: Column(mainAxisSize: MainAxisSize.min, children: [
                    DropdownButtonFormField<int>(
                        initialValue: month,
                        decoration: const InputDecoration(labelText: 'Mês'),
                        items: [
                          for (int i = 1; i <= 12; i++)
                            DropdownMenuItem(
                                value: i,
                                child: Text(DateFormat.MMMM('pt_BR')
                                    .format(DateTime(2026, i))))
                        ],
                        onChanged: (value) {
                          if (value != null) month = value;
                        }),
                    const SizedBox(height: 16),
                    TextFormField(
                        initialValue: year.toString(),
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(labelText: 'Ano'),
                        validator: (value) {
                          final n = int.tryParse(value ?? '');
                          return n == null || n < 1900 || n > 2100
                              ? 'Informe um ano de 1900 a 2100'
                              : null;
                        },
                        onSaved: (value) => year = int.parse(value!)),
                  ])),
              actions: [
                TextButton(
                    onPressed: () => Navigator.pop(dialogContext),
                    child: const Text('Cancelar')),
                FilledButton(
                    onPressed: () {
                      if (pickerForm.currentState!.validate()) {
                        pickerForm.currentState!.save();
                        Navigator.pop(dialogContext, DateTime(year, month));
                      }
                    },
                    child: const Text('Selecionar'))
              ]));
}
