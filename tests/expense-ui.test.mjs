import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
function setup(){
 const fields=new Map();
 const $=id=>{if(!fields.has(id))fields.set(id,{value:'',listeners:{},addEventListener(type,fn){this.listeners[type]=fn;},setSelectionRange(start){this.selectionStart=start;},showModal(){this.open=true;},close(){this.open=false;},focus(){},select(){}});return fields.get(id);};
 const context=vm.createContext({$,KEY:true,saving:false,expenses:[{id:'a',name:'Mercado',cents:12550}],parseAmount:raw=>Number(raw.replaceAll('.','').replace(',','.'))*100,mutate:async action=>{await action('user');return true;},window:{expenseCloud:{update:async(...args)=>{context.saved=args;}}},toast:()=>{}});
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 for(const script of scripts)new vm.Script(script);
 vm.runInContext(scripts[1],context);
 return {context,$};
}
test('digitação, colagem, limite e exclusão usam centavos',()=>{
 const {$}=setup(),input=$('amount');
 for(const [raw,expected] of [['1','0,01'],['1234','12,34'],['R$ 1.234,56','1.234,56'],['000','0,00'],['99999999999','999.999.999,99'],['','']]){
  input.value=raw;input.selectionStart=raw.length;input.listeners.input({});assert.equal(input.value,expected);
 }
 input.value='12,34';input.selectionStart=5;input.listeners.beforeinput();input.value='123456789012';input.listeners.input({});assert.equal(input.value,'12,34');
 input.value='1293,45';input.selectionStart=3;input.listeners.input({});assert.equal(input.value,'1.293,45');assert.equal(input.selectionStart,4);
});
test('edição preenche e salva nome e valor juntos; nome vazio é rejeitado',async()=>{
 const {context,$}=setup();vm.runInContext('openEdit(expenses[0])',context);
 assert.equal($('edit-name').value,'Mercado');assert.equal($('edit-amount').value,'125,50');
 $('edit-name').value='   ';await $('edit-form').onsubmit({preventDefault(){}});assert.equal(context.saved,undefined);
 $('edit-name').value=' Supermercado ';$('edit-amount').value='200,00';await $('edit-form').onsubmit({preventDefault(){}});
 assert.deepEqual(Array.from(context.saved),['user','a','Supermercado',20000]);assert.equal($('edit-dialog').open,false);
});
