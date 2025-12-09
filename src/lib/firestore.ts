// src/lib/firestore.ts
import { db } from "./firebase";
import { collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc, query, orderBy } from "firebase/firestore";

export const addExpense = async (data: any) => {
  if (!db) return;
  await addDoc(collection(db, "expenses"), {
    ...data,
    userId: db.app.options.projectId,
    createdAt: new Date(),
  });
};

export const onExpenses = (callback: (expenses: any[]) => void) => {
  if (!db) return () => {};
  const q = query(collection(db, "expenses"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const expenses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(expenses);
  });
};

export const updateExpense = async (id: string, data: any) => {
  if (!db) return;
  await updateDoc(doc(db, "expenses", id), data);
};

export const deleteExpense = async (id: string) => {
  if (!db) return;
  await deleteDoc(doc(db, "expenses", id));
};