import 'package:flutter/services.dart';

/// Interpreta os dígitos digitados como centavos, sem usar ponto flutuante.
class CurrencyInputFormatter extends TextInputFormatter {
  static String formatCents(int cents) {
    final digits = cents.toString().padLeft(3, '0');
    final whole = digits
        .substring(0, digits.length - 2)
        .replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => '.');
    return '$whole,${digits.substring(digits.length - 2)}';
  }

  @override
  TextEditingValue formatEditUpdate(
      TextEditingValue oldValue, TextEditingValue newValue) {
    if (!newValue.composing.isCollapsed) return newValue;
    final digits = newValue.text.replaceAll(RegExp(r'[^0-9]'), '');
    if (digits.isEmpty) return const TextEditingValue();
    final normalized = digits.replaceFirst(RegExp(r'^0+'), '');
    if (normalized.length > 11) return oldValue;
    final formatted =
        formatCents(int.parse(normalized.isEmpty ? '0' : normalized));
    // Mantém a posição relativa aos dígitos à direita ao editar no meio.
    final caret = newValue.selection.isValid
        ? newValue.selection.extentOffset.clamp(0, newValue.text.length)
        : newValue.text.length;
    var remaining =
        newValue.text.substring(caret).replaceAll(RegExp(r'[^0-9]'), '').length;
    var offset = formatted.length;
    while (offset > 0 && remaining > 0) {
      offset--;
      if (RegExp(r'[0-9]').hasMatch(formatted[offset])) remaining--;
    }
    return TextEditingValue(
        text: formatted,
        selection: TextSelection.collapsed(
            offset: formatted == newValue.text ? caret : offset));
  }
}
