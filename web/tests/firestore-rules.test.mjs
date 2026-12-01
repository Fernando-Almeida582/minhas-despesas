import { readFileSync } from 'node:fs';
import { test, before, after, beforeEach } from 'node:test';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, collection, setDoc, getDoc, getDocs, updateDoc, deleteDoc } from 'firebase/firestore';
let env;
const valid={name:'Mercado',cents:12550,month:'2026-11',date:'2026-11-01T12:00:00'};
before(async()=>{env=await initializeTestEnvironment({projectId:'demo-gastos',firestore:{host:'127.0.0.1',port:8080,rules:readFileSync(new URL('../../firestore.rules', import.meta.url),'utf8')}})});
beforeEach(async()=>env.clearFirestore());after(async()=>env?.cleanup());
test('o proprietário pode listar, criar, editar e excluir',async()=>{
 const db=env.authenticatedContext('a').firestore(),ref=doc(db,'users/a/expenses/1');
 await assertSucceeds(setDoc(ref,valid));await assertSucceeds(getDocs(collection(db,'users/a/expenses')));
 await assertSucceeds(updateDoc(ref,{cents:20000}));await assertSucceeds(deleteDoc(ref));
});
test('anônimo e outra conta não podem ler nem alterar',async()=>{
 await env.withSecurityRulesDisabled(async context=>setDoc(doc(context.firestore(),'users/a/expenses/1'),valid));
 for(const db of [env.unauthenticatedContext().firestore(),env.authenticatedContext('b').firestore()]){
  const ref=doc(db,'users/a/expenses/1');await assertFails(getDoc(ref));await assertFails(getDocs(collection(db,'users/a/expenses')));
  await assertFails(setDoc(ref,valid));await assertFails(updateDoc(ref,{cents:1}));await assertFails(deleteDoc(ref));
 }
});
test('bloqueia valores e meses inválidos e campos extras',async()=>{
 const db=env.authenticatedContext('a').firestore(),ref=doc(db,'users/a/expenses/1');
 for(const payload of [{...valid,cents:0},{...valid,cents:-1},{...valid,cents:1.5},{...valid,month:'2026-13'},{...valid,name:''},{...valid,owner:'b'}])await assertFails(setDoc(ref,payload));
 await assertFails(setDoc(doc(db,'users/a'),{name:'fora do esquema'}));
});
