# Minhas despesas

Aplicativo Flutter com autenticação Firebase (e-mail/senha e Google) e despesas sincronizadas no Firestore.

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
