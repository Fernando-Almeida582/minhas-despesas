import 'package:flutter/material.dart';

// Vetor local: sem requisição externa para desenhar o ícone.
class GoogleMark extends StatelessWidget {
  const GoogleMark({super.key});
  @override
  Widget build(BuildContext context) => SizedBox(
      width: 20, height: 20, child: CustomPaint(painter: _GooglePainter()));
}

class _GooglePainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 24, size.height / 24);
    final blue = Path()
      ..moveTo(21.6, 12.23)
      ..cubicTo(21.6, 11.52, 21.54, 10.84, 21.42, 10.18)
      ..lineTo(12, 10.18)
      ..lineTo(12, 14.06)
      ..lineTo(17.38, 14.06)
      ..cubicTo(17.15, 15.31, 16.44, 16.37, 15.38, 17.08)
      ..lineTo(15.38, 19.59)
      ..lineTo(18.62, 19.59)
      ..cubicTo(20.51, 17.85, 21.6, 15.28, 21.6, 12.23)
      ..close();
    canvas.drawPath(blue, Paint()..color = const Color(0xFF4285F4));
    final g = Path()
      ..moveTo(12, 22)
      ..cubicTo(14.7, 22, 16.96, 21.1, 18.62, 19.59)
      ..lineTo(15.38, 17.08)
      ..cubicTo(14.48, 17.68, 13.33, 18.05, 12, 18.05)
      ..cubicTo(9.4, 18.05, 7.2, 16.3, 6.41, 13.95)
      ..lineTo(3.07, 13.95)
      ..lineTo(3.07, 16.54)
      ..cubicTo(4.72, 19.79, 8.09, 22, 12, 22)
      ..close();
    canvas.drawPath(g, Paint()..color = const Color(0xFF34A853));
    final y = Path()
      ..moveTo(6.41, 13.95)
      ..cubicTo(6.21, 13.35, 6.09, 12.69, 6.09, 12)
      ..cubicTo(6.09, 11.31, 6.21, 10.65, 6.41, 10.05)
      ..lineTo(6.41, 7.46)
      ..lineTo(3.07, 7.46)
      ..cubicTo(2.39, 8.82, 2, 10.36, 2, 12)
      ..cubicTo(2, 13.64, 2.39, 15.18, 3.07, 16.54)
      ..close();
    canvas.drawPath(y, Paint()..color = const Color(0xFFFBBC05));
    final r = Path()
      ..moveTo(12, 5.95)
      ..cubicTo(13.47, 5.95, 14.79, 6.46, 15.83, 7.46)
      ..lineTo(18.7, 4.59)
      ..cubicTo(16.97, 2.98, 14.7, 2, 12, 2)
      ..cubicTo(8.09, 2, 4.72, 4.21, 3.07, 7.46)
      ..lineTo(6.41, 10.05)
      ..cubicTo(7.2, 7.7, 9.4, 5.95, 12, 5.95)
      ..close();
    canvas.drawPath(r, Paint()..color = const Color(0xFFEA4335));
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
