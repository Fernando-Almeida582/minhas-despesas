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

test('valida os três tipos de lançamento do orçamento e restringe o acesso ao proprietário', async () => {
  const db = env.authenticatedContext('a').firestore();
  const other = env.authenticatedContext('b').firestore();
  const anonymous = env.unauthenticatedContext().firestore();
  const income = doc(db, 'users/a/budget/income');
  const recurring = doc(db, 'users/a/budget/recurring');
  const installment = doc(db, 'users/a/budget/installment');
  const base = { name: 'Lançamento', cents: 10000, month: '2027-01' };
  await assertSucceeds(setDoc(income, { ...base, kind: 'income' }));
  await assertSucceeds(setDoc(recurring, { ...base, kind: 'recurring' }));
  await assertSucceeds(setDoc(installment, { ...base, kind: 'installment', total: 4, paid: 1 }));
  await assertSucceeds(updateDoc(recurring, { endMonth: '2027-03' }));
  await assertSucceeds(updateDoc(installment, { paid: 4 }));
  await assertFails(updateDoc(installment, { paid: 5 }));
  await assertFails(updateDoc(recurring, { endMonth: '2027-13' }));
  await assertFails(updateDoc(income, { paid: 1 }));
  await assertFails(setDoc(income, { ...base, kind: 'unknown' }));
  await assertFails(getDoc(doc(other, income.path)));
  await assertFails(getDoc(doc(anonymous, income.path)));
  await assertFails(updateDoc(doc(other, income.path), { cents: 1 }));
  await assertSucceeds(deleteDoc(income));
});

test('só o proprietário pode remover e restaurar uma ocorrência programada', async () => {
  const db = env.authenticatedContext('a').firestore();
  const other = env.authenticatedContext('b').firestore();
  const recurring = doc(db, 'users/a/budget/recurring');
  const exclusion = doc(db, 'users/a/budget/skip_recurring_2026-12');
  const marker = { kind: 'exclusion', entryId: 'recurring', month: '2026-12' };
  await assertFails(setDoc(exclusion, marker));
  await assertSucceeds(setDoc(recurring, {
    name: 'Conta', kind: 'recurring', cents: 1000, month: '2026-12', endMonth: '2026-12',
  }));
  await assertFails(setDoc(exclusion, { ...marker, month: '2027-01' }));
  await assertFails(setDoc(doc(other, exclusion.path), marker));
  await assertSucceeds(setDoc(exclusion, marker));
  await assertSucceeds(setDoc(exclusion, marker));
  await assertFails(getDoc(doc(other, exclusion.path)));
  await assertSucceeds(deleteDoc(exclusion));
  await assertSucceeds(getDoc(recurring));
});
