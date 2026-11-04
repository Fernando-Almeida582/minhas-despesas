from pathlib import Path
import json
import re

root = Path(__file__).resolve().parent
html = root / 'public/index.html'
auth = root / 'public/auth.js'
if not html.exists() or not auth.exists():
    raise SystemExit('Execute na pasta do projeto que contém public/ e firebase.json.')
revision = '20261101-1520'
s = html.read_text()
s = re.sub(r'src="auth\.js(?:\?[^\"]*)?"', f'src="auth.js?v={revision}"', s)
start = s.index('function cloudError(error)')
end = s.index('window.setExpenseUser=', start)
s = s[:start] + '''function cloudError(error){
 const code=String(error?.code||error?.name||'erro-desconhecido');
 if(code==='app/cloud-not-ready')return 'Os arquivos do site estão desatualizados no navegador. Recarregue a página para concluir a atualização.';
 const messages={'permission-denied':'O Firestore recusou o acesso. Confira as regras publicadas para a sua conta.','unavailable':'Não foi possível conectar ao Firestore. Confira a internet e se o navegador está bloqueando a conexão.','not-found':'O recurso solicitado não foi encontrado. Confirme o projeto gastos-e7a73 e o banco (default).','unauthenticated':'A sessão expirou. Saia e entre novamente.','resource-exhausted':'A cota do banco foi atingida. Aguarde a renovação da cota no plano gratuito.'};
 const detail=String(error?.message||'').replace(/AIza[0-9A-Za-z_-]+/g,'[chave omitida]').slice(0,500);
 return (messages[code]||'Falha ao acessar o Firestore.')+' Código: '+code+(detail?' — '+detail:'');
}
''' + s[end:]
s=s.replace('if(user)try{unsubscribe=window.expenseCloud.subscribe', "if(user)try{if(!window.expenseCloud)throw Object.assign(new Error('Módulo de dados não inicializado'),{code:'app/cloud-not-ready'});unsubscribe=window.expenseCloud.subscribe")
# Ampliar o seletor para evitar cortar o ano no celular.
s=s.replace('.period-bar input{width:190px}', '.period-bar input{width:240px;min-width:0}')
s=s.replace('.period-bar input{width:170px}', '.period-bar input{width:calc(100% - 102px);padding:12px 8px}')
html.write_text(s)
auth.write_text(re.sub(r"import\('\./firestore\.js(?:\?[^']*)?'\)", f"import('./firestore.js?v={revision}')", auth.read_text()))
config_path=root/'firebase.json'
config=json.loads(config_path.read_text())
for entry in config.setdefault('hosting',{}).setdefault('headers',[]):
    entry['headers']=[h for h in entry.get('headers',[]) if h['key'].lower()!='cache-control']
config['hosting']['headers'].append({'source':'**','headers':[{'key':'Cache-Control','value':'no-cache, max-age=0, must-revalidate'}]})
config_path.write_text(json.dumps(config,indent=2))
print('Versionamento, cache e diagnóstico atualizados. Publique o Hosting novamente.')
