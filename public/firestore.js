import { getFirestore, collection, doc, onSnapshot, setDoc, updateDoc, deleteDoc } from 'https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js';

export function installExpenseCloud(app, auth) {
  const db = getFirestore(app);
  const check = uid => { if (!uid || auth.currentUser?.uid !== uid) throw new Error('Sua sessão mudou. Entre novamente.'); };
  const ref = (uid,id) => doc(db,'users',uid,'expenses',id);
  window.expenseCloud = {
    subscribe(uid, next, error) {
      check(uid);
      return onSnapshot(collection(db,'users',uid,'expenses'), {includeMetadataChanges:true}, snapshot => {
        next(snapshot.docs.map(d=>({id:d.id,...d.data()})),snapshot.metadata);
      }, error);
    },
    async add(uid, expense) { check(uid); const {id,...data}=expense; await setDoc(ref(uid,id),data); },
    async update(uid,id,name,cents) { check(uid); await updateDoc(ref(uid,id),{name,cents}); },
    async remove(uid,id) { check(uid); await deleteDoc(ref(uid,id)); }
  };
}
