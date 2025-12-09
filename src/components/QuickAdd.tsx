import { useState } from "react";
import { uploadImage } from "../lib/imgbb";
import { addExpense } from "../lib/firestore";

const CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Education", "Entertainment", "Health", "Others"];

export default function QuickAdd({ onClose }: { onClose: () => void }) {
  const [amount, setAmount] = useState("");
  const [desc, setDesc] = useState("");
  const [category, setCategory] = useState("Food"); // Default category
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const save = async () => {
    if (!amount || !desc) return;
    setLoading(true);
    let receiptUrl = "";
    if (file) {
        try {
            receiptUrl = await uploadImage(file);
        } catch (error) {
            console.error("Image upload failed", error);
        }
    }
    
    await addExpense({
      amount: Number(amount),
      description: desc,
      category: category, // Added category
      date: new Date(),
      receiptUrl
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 w-full max-w-md shadow-2xl">
        <h2 className="text-2xl font-bold mb-6 dark:text-white">Add Expense</h2>
        
        <div className="space-y-4">
          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            className="w-full p-4 border dark:border-slate-600 rounded-xl text-2xl dark:bg-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
            autoFocus
          />
          
          <input
            type="text"
            placeholder="What was it?"
            value={desc}
            onChange={e => setDesc(e.target.value)}
            className="w-full p-4 border dark:border-slate-600 rounded-xl dark:bg-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <select 
            value={category} 
            onChange={e => setCategory(e.target.value)}
            className="w-full p-4 border dark:border-slate-600 rounded-xl dark:bg-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <input
            type="file"
            accept="image/*"
            onChange={e => e.target.files && setFile(e.target.files[0])}
            className="w-full text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
          />
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={save} disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-bold transition-colors disabled:opacity-50">
            {loading ? "Saving..." : "Save"}
          </button>
          <button onClick={onClose} className="flex-1 bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-white py-4 rounded-xl font-bold hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}