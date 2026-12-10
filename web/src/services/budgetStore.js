import { collection, deleteDoc, doc, increment, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase.js';

function entries(uid) {
  if (!uid || auth.currentUser?.uid !== uid) throw new Error('Sua sessão mudou. Entre novamente.');
  return collection(db, 'users', uid, 'budget');
}

export const budgetStore = {
  subscribe(uid, next, error) {
    return onSnapshot(entries(uid), { includeMetadataChanges: true }, snapshot => {
      next(snapshot.docs.map(document => ({ ...document.data(), id: document.id })), snapshot.metadata);
    }, error);
  },
  add(uid, entry) {
    return setDoc(doc(entries(uid)), entry);
  },
  update(uid, id, changes) {
    return updateDoc(doc(entries(uid), id), changes);
  },
  changePaid(uid, id, delta) {
    return updateDoc(doc(entries(uid), id), { paid: increment(delta) });
  },
  remove(uid, id) {
    return deleteDoc(doc(entries(uid), id));
  },
};
