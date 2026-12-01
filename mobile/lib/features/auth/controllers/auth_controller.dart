import 'package:flutter/material.dart';
import '../services/auth_service.dart';

enum AuthMode { login, register, reset }

class AuthController extends ChangeNotifier {
  final AuthService auth;
  AuthController(this.auth);
  final form = GlobalKey<FormState>();
  final name = TextEditingController(),
      email = TextEditingController(),
      password = TextEditingController();
  AuthMode mode = AuthMode.login;
  bool busy = false, obscure = true;
  String? message;
  bool _disposed = false;
  bool get mounted => !_disposed;
  void _update(VoidCallback action) {
    if (!mounted) return;
    action();
    notifyListeners();
  }

  void togglePassword() => _update(() => obscure = !obscure);
  @override
  void dispose() {
    _disposed = true;
    name.dispose();
    email.dispose();
    password.dispose();
    super.dispose();
  }

  void change(AuthMode next) => _update(() {
        mode = next;
        message = null;
        password.clear();
        form.currentState?.reset();
      });
  Future<void> signInWithGoogle() => act(auth.google);

  Future<void> act(Future<void> Function() action) async {
    if (busy || !mounted) return;
    _update(() {
      busy = true;
      message = null;
    });
    try {
      await action();
    } catch (e) {
      if (mounted) _update(() => message = authMessage(e));
    } finally {
      if (mounted) _update(() => busy = false);
    }
  }

  Future<void> submit() async {
    if (!form.currentState!.validate()) return;
    await act(() async {
      switch (mode) {
        case AuthMode.login:
          await auth.login(email.text, password.text);
          break;
        case AuthMode.register:
          await auth.register(name.text, email.text, password.text);
          break;
        case AuthMode.reset:
          await auth.reset(email.text);
          if (mounted)
            _update(() => message =
                'Se houver uma conta elegível, você receberá as instruções por e-mail.');
          break;
      }
    });
  }
}
