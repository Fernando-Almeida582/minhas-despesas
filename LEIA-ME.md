# Minhas despesas — Firebase Auth + Cloud Firestore

Aplicação web estática para o projeto gastos-e7a73. Login por Google e e-mail/senha, edição de valores e controle mensal de despesas passadas, presentes e futuras.

## Ativação no seu projeto

1. Mantenha o projeto no plano Spark, sem vincular conta de faturamento. O app usa Hosting, Authentication e Firestore padrão, sem Functions, uploads ou recursos que exijam Blaze.
2. No console do Firebase, crie Cloud Firestore Standard, banco `(default)`. Este código usa esse banco; se você criou outro nome/edição, confira antes de publicar.
3. Os provedores Google e E-mail/senha já foram habilitados pelo proprietário. Confira o domínio do Hosting em Authentication > Configurações > Domínios autorizados.
4. Publique Hosting E regras. Criar o banco não instala estas regras automaticamente.

Na pasta que contém firebase.json:

```bash
firebase deploy --only hosting,firestore:rules --project gastos-e7a73
```

No computador, se não houver CLI, instale com `npm install -g firebase-tools` e execute `firebase login`. No Cloud Shell, use a CLI existente. Se precisar de autenticação remota, use `firebase login --no-localhost`; não compartilhe códigos/tokens.

O deploy atualiza o Hosting padrão do projeto. Não execute nesse destino se ele hospedar outro app que você queira preservar.

## Atualizar pelo celular

Envie este ZIP ao Cloud Shell, com o nome minhas-despesas-firebase.zip, e execute:

```bash
unzip -o ~/minhas-despesas-firebase.zip -d ~/despesas-atualizado
cd ~/despesas-atualizado/minhas-despesas-firebase
firebase deploy --only hosting,firestore:rules --project gastos-e7a73
```

Se o arquivo foi renomeado ao baixar, ajuste o nome no unzip. O ZIP contém firebase.json, firestore.rules e public/.

## Dados compartilhados com Flutter

Caminho: `users/{UID}/expenses/{id}`.

Cada documento contém SOMENTE:

- name: nome, até 100 caracteres.
- cents: inteiro positivo em centavos, até 99999999999.
- month: mês de referência YYYY-MM, de 1900-01 a 2100-12.
- date: data original de criação em string ISO 8601, até 40 caracteres.

As duas versões usam o mesmo Firebase Auth, mesmo UID, mesmo caminho e formato. Use a mesma conta para ver as mesmas despesas. E-mail parecido não substitui a identidade UID. Atualizar o valor altera só `cents`, sem regravar todos os registros ou apagar dados criados em outro aparelho. Edições simultâneas do mesmo campo seguem a última gravação aceita pelo Firestore.

As regras permitem ler/gravar/excluir apenas a coleção da própria conta e validam o formato de cada lançamento. Não use regras abertas `allow read, write: if true`.

## Controle mensal

Selecione mês/ano ou use as setas e “Mês atual”. O total e a lista consideram apenas o mês selecionado. Novas despesas entram nesse mês, independentemente da data em que você as registrou. Datas embaixo dos itens indicam quando foram criados. Meses futuros são planejamento manual, sem pagamentos ou recorrência automática.

## Campos e conexão

Não há importação de gastos locais nesta versão. As despesas são lidas e gravadas diretamente no Firestore da conta autenticada.

Os campos de nome e valor ficam editáveis durante conexão, falha de leitura e gravação pendente. Apenas o botão de envio é bloqueado durante uma gravação, para evitar duplicação. Em erro, o texto digitado é preservado. “Tentar conectar novamente” reinicia a assinatura sem apagar o rascunho. Se você começar outro rascunho durante a gravação anterior, ele não é limpo quando a primeira termina.

Se aparecer acesso negado, publique as regras fornecidas e confirme o banco (default) no projeto gastos-e7a73. Esta correção da interface não contorna permissões do banco.

## Conexão e cache

O Firestore é a fonte de dados. A interface informa conexão, dados em cache e gravações pendentes. A web usa cache padrão em memória, sem ativar persistência de despesas no navegador. Dados antigos locais não são lidos, alterados ou apagados por esta versão. Sem internet, uma gravação pode permanecer pendente até reconectar; não é apresentada como confirmação do servidor antes disso.

O listener carrega a coleção da conta e filtra os meses na interface. Isso consome leituras do plano Spark; não é ilimitado. Ao atingir cotas, podem ocorrer restrições de serviço, sem upgrade automático realizado por este código.

## Validação e limites desta entrega

Verificados em Node com adaptador simulado: campos habilitados durante conexão e falha de leitura, envio após falha, retry sem apagar rascunho, preservação de novo rascunho durante gravação pendente, prevenção de envios duplicados, totais mensais, edição e isolamento na troca de conta. Sintaxe JavaScript verificada.

Não foi realizado deploy nem teste com contas/dados reais do seu projeto. Os testes de regras abaixo foram incluídos, mas não executados neste ambiente.

## Testar regras localmente (opcional, computador)

Com Java compatível, Node, npm e Firebase CLI:

```bash
npm install
firebase emulators:exec --only firestore --project demo-gastos "npm test"
```

Os testes em tests/firestore-rules.test.mjs verificam acesso do proprietário, negação para anônimo/outra conta, valores inválidos e campos extras. O projeto demo-gastos é somente local, sem acessar o banco real. A versão Firebase do teste é independente do SDK web pinado em public/.

Referências oficiais:
https://firebase.google.com/docs/firestore/security/rules-conditions
https://firebase.google.com/docs/firestore/query-data/listen
https://firebase.google.com/docs/firestore/manage-data/transactions

## Diagnóstico de conexão e cache

Os scripts auth.js e firestore.js são versionados e o Hosting envia Cache-Control sem reutilização de arquivos desatualizados. A mensagem de erro apresenta código e detalhe do SDK, sem concluir antecipadamente que seja permissão. O aviso app/cloud-not-ready indica módulo não inicializado/desatualizado. A coleção é criada pela primeira gravação; não é necessário criá-la manualmente.
