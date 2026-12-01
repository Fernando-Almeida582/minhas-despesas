# Minhas despesas

Aplicação web em React com Vite, Firebase Authentication e Cloud Firestore. Permite entrar com Google ou e-mail e senha, recuperar a senha e acompanhar despesas por mês.

## Desenvolvimento local

Use Node.js 20.19+ na linha 20 ou 22.12+ na linha 22 ou superior.

```sh
npm install
npm run dev
```

Abra o endereço informado pelo Vite. O app usa o projeto Firebase `gastos-e7a73`. Para testar a entrada com Google, confira se o domínio usado está autorizado em Authentication no console do Firebase.

## Estrutura

| Pasta | Responsabilidade |
| --- | --- |
| `src/features/auth/` | Formulário de autenticação, cadastro, recuperação de senha e mensagens |
| `src/features/expenses/` | Tela mensal, formulários, lista, resumo, máscara monetária e hook de sincronização |
| `src/services/` | Inicialização do Firebase e acesso à coleção de despesas |
| `src/styles/` | Estilos da aplicação |
| `public/` | Arquivos estáticos copiados para o build |
| `tests/` | Testes da lógica de despesas e das regras do Firestore |

`src/main.jsx` monta o React. `src/App.jsx` acompanha a sessão e exibe a área correspondente.

## Dados compartilhados com Flutter

O site e o [app Flutter para Android e iOS](https://github.com/Fernando-Almeida582/minhas-despesas-flutter) usam o mesmo Firebase Authentication e a coleção `users/{UID}/expenses/{id}`. Entre com a mesma conta para acessar os mesmos registros. As regras do Firestore restringem o acesso ao UID autenticado do proprietário e validam o formato da despesa.

A configuração Web identifica o app no Firebase. Chaves de conta de serviço, segredos OAuth e tokens de sessão ficam fora do código. Para desenvolver com um projeto independente, troque a configuração do SDK em `src/services/firebase.js` e use um projeto Firebase seu.

| Campo | Formato |
| --- | --- |
| `name` | Nome com até 100 caracteres |
| `cents` | Valor inteiro positivo em centavos, até 99.999.999.999 |
| `month` | Mês de referência no formato `YYYY-MM`, de `1900-01` a `2100-12` |
| `date` | Data original de criação em string ISO 8601 |

A lista e o total consideram o mês selecionado. Novos lançamentos usam esse mês, mesmo quando ele é passado ou futuro. A edição atualiza o nome e o valor do documento. As regras limitam o acesso ao proprietário da conta e validam os campos.

A interface mostra quando os dados vêm do cache em memória e quando gravações aguardam confirmação. Os campos continuam editáveis durante uma gravação. Reconectar preserva o rascunho. Se você começar outro rascunho enquanto uma gravação está pendente, ele é preservado quando ela termina.

## Testes

```sh
npm test
firebase emulators:exec --only firestore --project demo-gastos "npm run test:rules"
```

O segundo comando requer a Firebase CLI e Java compatível com o emulador. O projeto `demo-gastos` isola os testes do banco real.

## Publicação

Confirme no console do projeto `gastos-e7a73` que o banco Firestore `(default)` existe e que os provedores Google e E-mail/senha estão habilitados. Com a Firebase CLI autenticada, execute na raiz do projeto:

```sh
npm install
npm run build
firebase deploy --only hosting,firestore:rules --project gastos-e7a73
```

O Firebase Hosting publica a pasta `dist/` no site `minhas-despesas-site`. Para revisar o build localmente antes da publicação, execute `npm run preview` após o build.
