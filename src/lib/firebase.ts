import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBS3vns8cOX9xEC1BQnfcRVqodGBtSalH8",
  authDomain: "spendwise-cd1c9.firebaseapp.com",
  projectId: "spendwise-cd1c9",
  storageBucket: "spendwise-cd1c9.firebasestorage.app",
  messagingSenderId: "774013183234",
  appId: "1:774013183234:web:439050e56eb4082554ce1b",
  measurementId: "G-460YPGYFMR"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const signInWithGoogle = () => signInWithPopup(auth, new GoogleAuthProvider());