import { db, auth } from "./firebase";
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  where,
  Timestamp 
} from "firebase/firestore";

// Shared Interface
export interface Expense {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: Date;
  // FIX: Explicitly allow 'null' so TypeScript doesn't complain when we save it
  receiptUrl?: string | null; 
  userId?: string;
  createdAt?: any;
}

// FIX 1: Save using the Auth User UID
export const addExpense = async (data: Omit<Expense, "id" | "userId" | "createdAt">) => {
  if (!db) {
    console.error("Firestore DB not initialized");
    return;
  }
  if (!auth.currentUser) {
    console.error("User not logged in, cannot add expense.");
    alert("You must be logged in to save expenses.");
    return;
  }

  try {
    console.log("Attempting to add expense...", data);
    await addDoc(collection(db, "expenses"), {
      ...data,
      userId: auth.currentUser.uid, 
      createdAt: new Date(),
    });
    console.log("Expense added successfully!");
  } catch (error) {
    console.error("Error adding expense:", error);
    alert("Failed to save. Check console for details.");
  }
};

// FIX 2: Accept 'userId' argument and convert Dates automatically
export const onExpenses = (userId: string, callback: (expenses: Expense[]) => void) => {
  if (!db) return () => {};

  console.log("Subscribing to expenses for user:", userId);

  const q = query(
    collection(db, "expenses"), 
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(q, (snapshot) => {
    console.log("Snapshot received! Docs count:", snapshot.size);
    
    const expenses = snapshot.docs.map(doc => {
      const data = doc.data();
      
      // FIX 4: Safety check for date conversion (Timestamp -> JS Date)
      let dateObj = new Date();
      if (data.date) {
         if (data.date instanceof Timestamp) {
            dateObj = data.date.toDate();
         } else if (data.date.seconds) {
            dateObj = new Date(data.date.seconds * 1000);
         } else {
            dateObj = new Date(data.date);
         }
      }

      return { 
        id: doc.id, 
        ...data,
        date: dateObj
      } as Expense;
    });
    
    callback(expenses);
  }, (error) => {
    console.error("Firestore Subscription Error:", error);
    if (error.message.includes("index")) {
        alert("Missing Index! Open the browser console (F12) and click the link in the error message.");
    }
  });
};

export const updateExpense = async (id: string, data: Partial<Expense>) => {
  if (!db) return;
  await updateDoc(doc(db, "expenses", id), data);
};

export const deleteExpense = async (id: string) => {
  if (!db) return;
  await deleteDoc(doc(db, "expenses", id));
};