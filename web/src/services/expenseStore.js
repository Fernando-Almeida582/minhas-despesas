import { collection, deleteDoc, doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase.js';

function expenses(uid) {
  if (!uid || auth.currentUser?.uid !== uid) {
    throw new Error('Sua sessão mudou. Entre novamente.');
  }
  return collection(db, 'users', uid, 'expenses');
}

export const expenseStore = {
  subscribe(uid, next, error) {
    return onSnapshot(expenses(uid), { includeMetadataChanges: true }, snapshot => {
      next(snapshot.docs.map(document => ({ ...document.data(), id: document.id })), snapshot.metadata);
    }, error);
  },
  async add(uid, data) {
    await setDoc(doc(expenses(uid)), data);
  },
  async update(uid, id, name, cents) {
    await updateDoc(doc(expenses(uid), id), { name, cents });
  },
  async remove(uid, id) {
    await deleteDoc(doc(expenses(uid), id));
  },
};
