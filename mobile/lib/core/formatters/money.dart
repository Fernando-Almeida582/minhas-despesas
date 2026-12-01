import 'package:intl/intl.dart';

final currency = NumberFormat.currency(locale: 'pt_BR', symbol: 'R\$');
String money(int cents) => currency.format(cents / 100);
int? parseCents(String raw) {
  var value = raw.trim().replaceAll(RegExp(r'\s|R\$'), '');
  if (value.contains(',')) {
    if (!RegExp(r'^\d+(?:\.\d{3})*(?:,\d{1,2})?$').hasMatch(value)) return null;
    value = value.replaceAll('.', '').replaceAll(',', '.');
  } else if (!RegExp(r'^\d+(?:\.\d{1,2})?$').hasMatch(value)) {
    return null;
  }
  final parts = value.split('.');
  final whole = int.tryParse(parts[0]);
  if (whole == null || whole > 999999999) return null;
  final fraction = parts.length == 2 ? int.parse(parts[1].padRight(2, '0')) : 0;
  final cents = whole * 100 + fraction;
  return cents > 0 ? cents : null;
}
