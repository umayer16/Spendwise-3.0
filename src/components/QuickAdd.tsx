import { useState } from "react";
import { uploadImage } from "../lib/imgbb";
import { addExpense } from "../lib/firestore";

export default function QuickAdd({ onClose }: { onClose: () => void }) {
  const [amount, setAmount] = useState("");
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const save = async () => {
    if (!amount || !desc) return;
    setLoading(true);
    let receiptUrl = "";
    if (file) receiptUrl = await uploadImage(file);
    await addExpense({
      amount: Number(amount),
      description: desc,
      date: new Date(),
      receiptUrl
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
      <div className="bg-white rounded-3xl p-8 w-96 shadow-2xl">
        <h2 className="text-2xl font-bold mb-6">Add Expense</h2>
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          className="w-full p-4 border rounded-xl mb-4 text-2xl"
        />
        <input
          type="text"
          placeholder="What was it?"
          value={desc}
          onChange={e => setDesc(e.target.value)}
          className="w-full p-4 border rounded-xl mb-4"
        />
        <input
          type="file"
          accept="image/*"
          onChange={e => e.target.files && setFile(e.target.files[0])}
          className="w-full mb-4"
        />
        <div className="flex gap-3">
          <button onClick={save} disabled={loading} className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold">
            {loading ? "Saving..." : "Save"}
          </button>
          <button onClick={onClose} className="flex-1 bg-gray-300 py-4 rounded-xl font-bold">Cancel</button>
        </div>
      </div>
    </div>
  );
}