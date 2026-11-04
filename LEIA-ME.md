# Minhas despesas — Flutter Android/iOS + Firestore

Código-fonte para cadastro, login Google/e-mail/senha, recuperação de senha, despesas, edição de valores e cálculo mensal de períodos passados, atuais e futuros. Usa Cubit e o mesmo banco do site.

Este ZIP NÃO contém APK/IPA nem plataformas nativas já geradas. O script preparar.py gera android/ e ios/ com o Flutter local sem sobrescrever lib/ e test/. A configuração Firebase nativa é obrigatória.

## Preparação em um computador

Flutter estável recente, Dart >=3.6, Python 3, Node.js e ferramentas Android. Para iOS: macOS e Xcode. Siga o flutter doctor. Em Windows, use python se python3 não estiver disponível.

```bash
python3 preparar.py
flutter pub get
npm install -g firebase-tools
firebase login
dart pub global activate flutterfire_cli
flutterfire configure --project=gastos-e7a73 --platforms=android,ios
```

O FlutterFire substitui lib/firebase_options.dart, que inicialmente é um aviso de configuração pendente. Os identificadores padrão gerados são br.com.fhcalmeida.despesas_flutter; confirme o applicationId e bundle ID efetivos e use os mesmos no Firebase. Se quiser alterá-los, faça antes do configure. Não reutilize appId da WEB para Android/iOS.

### Android

- Registre o app Android no mesmo projeto gastos-e7a73.
- Cadastre SHA-1/SHA-256 de debug e das chaves de release/Play App Signing utilizadas. Obtenha-os com `./gradlew signingReport` dentro de android (Windows: gradlew.bat).
- Baixe google-services.json atualizado e coloque em android/app/google-services.json. Execute FlutterFire configure novamente e confira o plugin Google Services.
- Confira minSdk/requisitos das dependências resolvidas. preparar.py adiciona INTERNET ao manifesto principal para builds release.

### iOS

- Registre o bundle ID do Runner no mesmo Firebase e baixe GoogleService-Info.plist do app iOS.
- Execute `python3 configurar_ios.py /caminho/GoogleService-Info.plist` para adicionar GIDClientID e REVERSED_CLIENT_ID em Info.plist, preservando os URL schemes existentes e criando backup.
- Confira as configurações geradas pelo FlutterFire e requisitos atuais do google_sign_in_ios. Ajuste deployment target, equipe de assinatura e bundle ID no Xcode.
- O client ID Web informado já é usado como serverClientId; o client ID iOS é diferente e vem do plist. Nenhuma chave secreta Google é utilizada.

## Banco e regras — configurar uma vez para site e app

Cloud Firestore Standard, banco `(default)`, projeto gastos-e7a73 no plano Spark. Provedores Google e E-mail/senha já habilitados pelo proprietário.

Na pasta deste ZIP:

```bash
firebase deploy --only firestore:rules --project gastos-e7a73
```

Se as mesmas regras já foram publicadas com o pacote web atualizado, não precisa publicá-las novamente. Não ative Blaze para este app. O código não usa Cloud Functions ou uploads pagos. Serviços gratuitos continuam sujeitos às cotas.

Dados em `users/{UID}/expenses/{id}`. Documento: name (string), cents (inteiro), month (YYYY-MM), date (ISO 8601). O formato é igual no site. As regras restringem cada conta ao próprio UID e validam campos/valores. Nunca use regras abertas.

## Meses e sincronização

Toque no mês/ano para selecionar qualquer período entre 1900 e 2100, use as setas ou “Mês atual”. A lista e o total são mensais. Novos gastos entram no período selecionado. O lápis edita o valor e recalcula o total. Não há recorrência ou pagamentos automáticos.

A coleção da conta é acompanhada por snapshots; alterações chegam também ao site atualizado. Atualizações de valor modificam só aquele campo, evitando sobrescrever a coleção inteira. A última gravação aceita prevalece se duas pessoas/dispositivos editarem o mesmo campo simultaneamente.

Flutter usa o cache offline padrão do SDK nativo. Dados em cache podem permanecer no aparelho, mas a interface consulta apenas o UID autenticado. O app indica pendências e aguarda confirmação do servidor; gravações offline podem continuar pendentes até reconectar. Não desinstale/limpe dados enquanto houver alterações pendentes.

## Campos e conexão

A importação local foi removida. O app usa apenas a coleção Firestore da conta. Os campos de nome e valor continuam editáveis durante leitura, erro e salvamento. O botão de adicionar fica temporariamente indisponível durante uma gravação para evitar envio duplicado. Falhas preservam o rascunho; uma gravação anterior não limpa um novo rascunho digitado enquanto ela estava pendente. Leitura e gravação têm estados separados no Cubit.

Se houver erro de permissões, publique firestore.rules e confirme o projeto e banco (default). O botão “Tentar carregar novamente” reinicia a leitura após falha. Esta versão não apaga gastos locais antigos nem gastos existentes no banco.

## Rodar e compilar

```bash
flutter analyze
flutter test
flutter run
flutter build apk --release
```

Saída APK: build/app/outputs/flutter-apk/app-release.apk. Configure assinatura de release antes de distribuir. Play Store: `flutter build appbundle --release`. Para IPA, use macOS/Xcode com assinatura Apple configurada e `flutter build ipa --release`.

## Verificação desta entrega

Flutter/Dart e SDKs Android/iOS não estão disponíveis no ambiente de criação. Não foram executados pub get, analyze, testes Dart ou builds. Testes com repositório em memória estão incluídos: validação de centavos, soma, edição, exclusão, separação de contas, períodos e falha de gravação. Scripts Python passaram na verificação de sintaxe. Regras de segurança e login/sincronização reais precisam de validação após a configuração no seu projeto.

Documentação:
https://firebase.google.com/docs/flutter/setup
https://firebase.google.com/docs/firestore/query-data/listen
https://pub.dev/packages/google_sign_in
https://pub.dev/packages/google_sign_in_ios
https://pub.dev/packages/cloud_firestore
