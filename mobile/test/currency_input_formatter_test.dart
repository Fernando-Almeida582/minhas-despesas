import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:despesas_flutter/core/formatters/currency_input_formatter.dart';

void main() {
  final formatter = CurrencyInputFormatter();
  TextEditingValue value(String text) => TextEditingValue(
      text: text, selection: TextSelection.collapsed(offset: text.length));

  test('digitação e exclusão deslocam os centavos automaticamente', () {
    var current = TextEditingValue.empty;
    for (final step in [
      ('1', '0,01'),
      ('0,012', '0,12'),
      ('0,123', '1,23'),
      ('1,234', '12,34'),
      ('12,3', '1,23')
    ]) {
      current = formatter.formatEditUpdate(current, value(step.$1));
      expect(current.text, step.$2);
      expect(current.selection.extentOffset, current.text.length);
    }
    expect(formatter.formatEditUpdate(current, value('')).text, '');
  });

  test('formata colagem, milhares e zero e limita ao valor permitido', () {
    for (final step in [
      ('R\$ 1.234,56', '1.234,56'),
      ('000', '0,00'),
      ('99999999999', '999.999.999,99')
    ]) {
      expect(
          formatter
              .formatEditUpdate(TextEditingValue.empty, value(step.$1))
              .text,
          step.$2);
    }
    final old = value('999.999.999,99');
    expect(formatter.formatEditUpdate(old, value('999999999999')), old);
  });

  test('preserva o cursor ao substituir um dígito no meio', () {
    final result = formatter.formatEditUpdate(
        value('12,34'),
        const TextEditingValue(
            text: '19,34', selection: TextSelection.collapsed(offset: 2)));
    expect(result.text, '19,34');
    expect(result.selection.extentOffset, 2);
  });
}
