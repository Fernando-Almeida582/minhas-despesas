import '../../../core/formatters/currency_input_formatter.dart';
import 'package:flutter/material.dart';
import '../../../core/formatters/money.dart';

class ExpenseForm extends StatelessWidget {
  final GlobalKey<FormState> formKey;
  final TextEditingController name, amount;
  final bool busy, leaving;
  final VoidCallback onSubmit;
  const ExpenseForm(
      {super.key,
      required this.formKey,
      required this.name,
      required this.amount,
      required this.busy,
      required this.leaving,
      required this.onSubmit});
  @override
  Widget build(BuildContext context) => Form(
      key: formKey,
      child: Column(children: [
        TextFormField(
            controller: name,
            enabled: !leaving,
            maxLength: 100,
            decoration: const InputDecoration(
                labelText: 'Nome da despesa',
                hintText: 'Ex.: Mercado, gasolina'),
            validator: (v) => v == null || v.trim().isEmpty
                ? 'Informe o nome da despesa'
                : null),
        const SizedBox(height: 12),
        TextFormField(
            controller: amount,
            enabled: !leaving,
            keyboardType: TextInputType.number,
            inputFormatters: [CurrencyInputFormatter()],
            decoration: const InputDecoration(
                labelText: 'Valor', prefixText: 'R\$ ', hintText: '0,00'),
            validator: (v) => parseCents(v ?? '') == null
                ? 'Informe um valor válido maior que zero'
                : null),
        const SizedBox(height: 16),
        FilledButton.icon(
            onPressed: busy || leaving ? null : onSubmit,
            icon: const Icon(Icons.add),
            label: const Text('Adicionar despesa'))
      ]));
}
