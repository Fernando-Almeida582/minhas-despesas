# Minhas Despesas · Flutter

Aplicativo Flutter para Android e iOS que organiza despesas por mês. Permite cadastrar, editar e excluir gastos, acompanhar o total mensal e entrar com Google ou e-mail e senha.

## Integração com a versão Web

O aplicativo e o [Minhas Despesas Web](../web/) usam o mesmo Firebase Authentication e o mesmo Cloud Firestore. A mesma conta acessa as mesmas despesas nas duas versões. As alterações são sincronizadas em tempo real quando o dispositivo está conectado.

Cada despesa fica em `users/{uid}/expenses/{expenseId}`. O documento usa `name` (texto), `cents` (inteiro positivo), `month` (AAAA-MM) e `date` (data serializada como texto). As [regras compartilhadas do Firestore](../firestore.rules) ficam na raiz e restringem a leitura e a gravação ao UID autenticado da conta.

## Configuração do Firebase

Para desenvolvimento independente, crie seu próprio projeto Firebase, habilite Cloud Firestore e os provedores Google e E-mail/senha, registre os aplicativos Android e iOS e rode `flutterfire configure --platforms=android,ios`. Atualize a configuração nativa e o ID OAuth Web usado pelo Google Sign-In. No Android, cadastre as impressões SHA da chave com que você vai assinar o aplicativo. No iOS, configure o URL scheme do cliente OAuth e execute em macOS com Xcode.

Os arquivos de configuração dos SDKs cliente e os IDs de cliente OAuth identificam os aplicativos. Credenciais de conta de serviço, segredos OAuth, tokens de sessão e chaves privadas de assinatura ficam fora do repositório. Use a configuração de assinatura de produção antes de distribuir o app Android.

## Organização

```text
lib/
  main.dart                   Inicialização do Firebase e do app
  app/                        MaterialApp, tema aplicado e controle da sessão
  core/
    theme/                    Tema visual compartilhado
    formatters/               Formatação de reais e leitura de valores em centavos
  features/
    auth/
      controllers/            AuthController: formulário, modos e operações de autenticação
      screens/                AuthPage: login, cadastro e recuperação de senha
      services/               AuthService: integração Firebase Auth e Google Sign-In
      widgets/                Componentes visuais da autenticação
    expenses/
      controllers/            HomeController, ExpenseCubit e ExpenseState
      screens/                HomePage: composição da tela de despesas
      models/                 Expense e snapshot de sincronização
      repositories/           Contrato ExpenseStore e implementação CloudExpenseStore
      widgets/                Formulário, resumo, itens e diálogos
  firebase_options.dart       Configuração gerada pelo FlutterFire
```

Cada tela cria e descarta sua controller. As controllers de tela usam `ChangeNotifier` e são observadas com `ListenableBuilder`. `AuthController` mantém o estado do formulário de autenticação; `HomeController` mantém o formulário de despesas, o mês selecionado e as ações da tela.

O `ExpenseCubit` existente mantém o estado das despesas e a assinatura em tempo real do repositório. Ele é criado por usuário autenticado e encerrado pelo `BlocProvider` ao trocar ou encerrar a sessão. A `HomeController` usa esse Cubit para gravar alterações; não é dona do seu ciclo de vida.

Widgets cuidam da apresentação e dos diálogos. Controllers coordenam ações e estado. Serviços e repositórios concentram chamadas externas. O repositório atualiza nome e valor juntos, preservando data e mês de referência.

## Executar e validar

Use Flutter 3.47 ou superior. O Android usa AGP 9 com Kotlin integrado
(`android.builtInKotlin=true`), sem aplicar o plugin Kotlin Android separado.
`android.newDsl=false` mantém a compatibilidade com os scripts dos plugins.

O Flutter 3.47.9 ainda pode emitir o aviso de KGP para `firebase_auth` e
`firebase_core`: a detecção lê o texto dos scripts e encontra a aplicação
condicional usada para suportar versões antigas do AGP. Com a configuração
acima, essa condição fica desativada e os plugins usam Kotlin integrado.

```bash
flutter pub get
flutter run
flutter analyze
flutter test
```

A análise exclui arquivos gerados em `build/` e `.dart_tool/`. Os testes usam um repositório em memória e um serviço de autenticação falso; não acessam o Firebase real.

## Distribuição

No Android, configure a assinatura de produção e execute `flutter build appbundle --release` para gerar o pacote da Google Play ou `flutter build apk --release` para gerar um APK. No iOS, use `flutter build ipa --release` no macOS com o Xcode e a assinatura Apple configurados.
