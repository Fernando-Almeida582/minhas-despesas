import 'package:firebase_auth/firebase_auth.dart';
import 'package:google_sign_in/google_sign_in.dart';

class AuthService {
  final FirebaseAuth firebase = FirebaseAuth.instance;
  Future<void>? _googleInitialization;
  static const webClientId =
      '501266968526-3ma2f53u3bk5bgd1f044ceacj5023iru.apps.googleusercontent.com';
  Future<void> login(String email, String password) async {
    await firebase.signInWithEmailAndPassword(
        email: email.trim(), password: password);
  }

  Future<void> register(String name, String email, String password) async {
    final result = await firebase.createUserWithEmailAndPassword(
        email: email.trim(), password: password);
    try {
      await result.user!.updateDisplayName(name.trim());
    } catch (_) {
      throw StateError(
          'Conta criada. Não foi possível salvar o nome agora. Você já pode entrar.');
    }
  }

  Future<void> google() async {
    _googleInitialization ??=
        GoogleSignIn.instance.initialize(serverClientId: webClientId);
    await _googleInitialization;
    final user = await GoogleSignIn.instance.authenticate();
    final token = user.authentication.idToken;
    if (token == null)
      throw StateError(
          'O Google não retornou um token. Confira a configuração nativa.');
    await firebase
        .signInWithCredential(GoogleAuthProvider.credential(idToken: token));
  }

  Future<void> reset(String email) =>
      firebase.sendPasswordResetEmail(email: email.trim());
  Future<void> logout() async {
    await firebase.signOut();
    if (_googleInitialization != null) {
      try {
        await GoogleSignIn.instance.signOut();
      } catch (_) {/* Firebase já encerrou a sessão. */}
    }
  }
}

String authMessage(Object error) {
  if (error is GoogleSignInException) {
    if (error.code == GoogleSignInExceptionCode.canceled)
      return 'Entrada cancelada.';
    return 'Não foi possível entrar com Google. Verifique a conexão e a configuração do aplicativo.';
  }
  if (error is FirebaseAuthException) {
    return switch (error.code) {
      'invalid-credential' ||
      'wrong-password' ||
      'user-not-found' =>
        'E-mail ou senha incorretos.',
      'email-already-in-use' => 'Este e-mail já possui uma conta.',
      'invalid-email' => 'Informe um e-mail válido.',
      'weak-password' => 'A senha não atende aos requisitos do projeto.',
      'network-request-failed' => 'Verifique sua conexão e tente novamente.',
      'too-many-requests' => 'Muitas tentativas. Aguarde e tente novamente.',
      'operation-not-allowed' =>
        'Este método precisa ser habilitado no Firebase.',
      'user-disabled' => 'Esta conta está desativada.',
      _ => 'Não foi possível concluir a operação. Tente novamente.',
    };
  }
  return error is StateError
      ? error.message.toString()
      : 'Não foi possível concluir. Tente novamente.';
}
