import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const app = initializeApp({apiKey:'AIzaSyCaH2cGzGfbcClTQC1bHQU6WC-YkYshw18',authDomain:'gastos-e7a73.firebaseapp.com',projectId:'gastos-e7a73',storageBucket:'gastos-e7a73.firebasestorage.app',messagingSenderId:'501266968526',appId:'1:501266968526:web:e6b843698b9b230f46059f'});
export const auth = getAuth(app);
auth.languageCode = 'pt-BR';
export const db = getFirestore(app);
