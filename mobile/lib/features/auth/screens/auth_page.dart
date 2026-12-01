import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';
import '../controllers/auth_controller.dart';
import '../services/auth_service.dart';
import '../widgets/google_mark.dart';

class AuthPage extends StatefulWidget {
  final AuthService auth;
  const AuthPage({super.key, required this.auth});
  @override
  State<AuthPage> createState() => _AuthPageState();
}

class _AuthPageState extends State<AuthPage> {
  late final controller = AuthController(widget.auth);
  @override
  void dispose() {
    controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
        listenable: controller,
        builder: (context, _) {
          final form = controller.form,
              name = controller.name,
              email = controller.email,
              password = controller.password;
          final mode = controller.mode,
              busy = controller.busy,
              obscure = controller.obscure,
              message = controller.message;
          final register = mode == AuthMode.register,
              reset = mode == AuthMode.reset;
          return PopScope<Object?>(
              canPop: mode == AuthMode.login,
              onPopInvokedWithResult: (didPop, result) {
                if (!didPop && mode != AuthMode.login && !busy) {
                  FocusManager.instance.primaryFocus?.unfocus();
                  controller.change(AuthMode.login);
                }
              },
              child: Scaffold(
                  body: SafeArea(
                      child: GestureDetector(
                behavior: HitTestBehavior.translucent,
                onTap: () {
                  FocusManager.instance.primaryFocus?.unfocus();
                },
                child: Center(
                    child: SingleChildScrollView(
                        padding: const EdgeInsets.all(24),
                        child: ConstrainedBox(
                            constraints: const BoxConstraints(maxWidth: 440),
                            child: AutofillGroup(
                                child: Form(
                                    key: form,
                                    child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.stretch,
                                        children: [
                                          const Icon(
                                              Icons
                                                  .account_balance_wallet_outlined,
                                              size: 52,
                                              color: green),
                                          const SizedBox(height: 22),
                                          Text(
                                              register
                                                  ? 'Crie sua conta'
                                                  : reset
                                                      ? 'Recuperar senha'
                                                      : 'Bem-vindo de volta',
                                              style: Theme.of(context)
                                                  .textTheme
                                                  .headlineMedium,
                                              textAlign: TextAlign.center),
                                          const SizedBox(height: 10),
                                          const Text(
                                              'Minhas despesas • Seu dinheiro, com clareza',
                                              textAlign: TextAlign.center),
                                          const SizedBox(height: 30),
                                          if (register) ...[
                                            TextFormField(
                                                controller: name,
                                                enabled: !busy,
                                                autofillHints: const [
                                                  AutofillHints.name
                                                ],
                                                textCapitalization:
                                                    TextCapitalization.words,
                                                maxLength: 100,
                                                decoration:
                                                    const InputDecoration(
                                                        labelText: 'Nome'),
                                                validator: (v) => v == null ||
                                                        v.trim().isEmpty
                                                    ? 'Informe seu nome'
                                                    : null),
                                            const SizedBox(height: 16)
                                          ],
                                          TextFormField(
                                              controller: email,
                                              enabled: !busy,
                                              autofillHints: const [
                                                AutofillHints.email
                                              ],
                                              keyboardType:
                                                  TextInputType.emailAddress,
                                              autocorrect: false,
                                              decoration: const InputDecoration(
                                                  labelText: 'E-mail'),
                                              validator: (v) => v == null ||
                                                      !RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$')
                                                          .hasMatch(v.trim())
                                                  ? 'Informe um e-mail válido'
                                                  : null),
                                          if (!reset) ...[
                                            const SizedBox(height: 16),
                                            TextFormField(
                                                controller: password,
                                                enabled: !busy,
                                                obscureText: obscure,
                                                autofillHints: [
                                                  register
                                                      ? AutofillHints
                                                          .newPassword
                                                      : AutofillHints.password
                                                ],
                                                decoration: InputDecoration(
                                                    labelText: 'Senha',
                                                    suffixIcon: IconButton(
                                                        onPressed: controller
                                                            .togglePassword,
                                                        tooltip: obscure
                                                            ? 'Mostrar senha'
                                                            : 'Ocultar senha',
                                                        icon: Icon(obscure
                                                            ? Icons
                                                                .visibility_outlined
                                                            : Icons
                                                                .visibility_off_outlined))),
                                                validator: (v) => v == null ||
                                                        v.isEmpty
                                                    ? 'Informe sua senha'
                                                    : register && v.length < 6
                                                        ? 'Use pelo menos 6 caracteres'
                                                        : null)
                                          ],
                                          const SizedBox(height: 22),
                                          FilledButton(
                                              onPressed: busy
                                                  ? null
                                                  : controller.submit,
                                              child: busy
                                                  ? const SizedBox(
                                                      width: 22,
                                                      height: 22,
                                                      child:
                                                          CircularProgressIndicator(
                                                              strokeWidth: 2))
                                                  : Text(register
                                                      ? 'Criar conta'
                                                      : reset
                                                          ? 'Enviar link de recuperação'
                                                          : 'Entrar')),
                                          if (!reset) ...[
                                            const SizedBox(height: 12),
                                            OutlinedButton.icon(
                                                onPressed: busy
                                                    ? null
                                                    : controller
                                                        .signInWithGoogle,
                                                icon: const GoogleMark(),
                                                label: const Text(
                                                    'Continuar com Google'),
                                                style: OutlinedButton.styleFrom(
                                                    minimumSize:
                                                        const Size.fromHeight(
                                                            50)))
                                          ],
                                          if (message != null)
                                            Padding(
                                                padding: const EdgeInsets.only(
                                                    top: 16),
                                                child: Semantics(
                                                    liveRegion: true,
                                                    child: Text(message,
                                                        textAlign:
                                                            TextAlign.center))),
                                          if (mode == AuthMode.login)
                                            TextButton(
                                                onPressed: busy
                                                    ? null
                                                    : () => controller
                                                        .change(AuthMode.reset),
                                                child: const Text(
                                                    'Esqueci minha senha')),
                                          TextButton(
                                              onPressed: busy
                                                  ? null
                                                  : () => controller.change(
                                                      register || reset
                                                          ? AuthMode.login
                                                          : AuthMode.register),
                                              child: Text(register || reset
                                                  ? 'Já tem conta? Entrar'
                                                  : 'Não tem conta? Cadastre-se')),
                                        ])))))),
              ))));
        });
  }
}
