# Minhas Despesas

Controle de despesas pessoais com duas interfaces. A [versão Web](web/) usa React e Vite. O [app móvel](mobile/) usa Flutter para Android e iOS. Ambas permitem registrar, editar e excluir despesas, navegar por mês e acompanhar o total do período.

## Firebase compartilhado

O Web e o App usam Firebase Authentication e Cloud Firestore. Ao entrar com a mesma conta nas duas interfaces, você acessa os mesmos registros. Cada despesa fica em `users/{uid}/expenses/{expenseId}` e usa `name`, `cents`, `month` e `date`.

O arquivo [firestore.rules](firestore.rules) é a fonte das regras dos dois clientes. Ele valida os campos e restringe o acesso ao UID autenticado da conta. [firebase.json](firebase.json) configura o Hosting para servir `web/dist` e aponta para as regras na raiz. [mobile/firebase.json](mobile/firebase.json) mantém apenas a configuração gerada pelo FlutterFire.

Para desenvolver com um ambiente próprio, crie um projeto Firebase, habilite Cloud Firestore e os provedores de login necessários e configure cada cliente com as instruções em [Web](web/README.md) e [Mobile](mobile/README.md). Mantenha credenciais de conta de serviço, segredos OAuth e chaves privadas de assinatura fora do repositório.

## Executar

O Web requer Node.js 20.19+ na série 20 ou 22.12+.

```bash
npm ci --prefix web
npm run dev --prefix web
```

Para o App, use Flutter 3.47 ou mais recente, com o SDK Android ou macOS e Xcode para iOS.

```bash
cd mobile
flutter pub get
flutter run
```

## Testar e compilar

Na raiz, valide a interface Web, o build e as regras com o emulador do Firestore:

```bash
npm test --prefix web
npm run build --prefix web
firebase emulators:exec --only firestore --project demo-gastos "npm run test:rules --prefix web"
```

Em `mobile/`, execute `flutter analyze` e `flutter test`. Os comandos para gerar o APK, o App Bundle ou o IPA estão na [documentação do App](mobile/README.md).

## Publicação

A partir da raiz, compile o Web e publique no projeto Firebase autorizado. Ao usar um projeto próprio, ajuste também `hosting.site` em `firebase.json` e substitua `SEU_PROJETO_FIREBASE` pelo ID desse projeto.

```bash
npm run build --prefix web
firebase deploy --only hosting,firestore:rules --project SEU_PROJETO_FIREBASE
```

O deploy das regras afeta ambos os clientes. O app Android/iOS tem compilação e distribuição próprias.

Os históricos de [minhas-despesas-web](https://github.com/Fernando-Almeida582/minhas-despesas-web) e [minhas-despesas-app](https://github.com/Fernando-Almeida582/minhas-despesas-app) foram importados para este repositório.
