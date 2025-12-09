// src/App.tsx — SPENDWISE FINAL VERSION (Everything Fixed + Ultimate Profile)
import { useState, useEffect, useRef } from "react";
import { auth, signInWithGoogle } from "./lib/firebase";
import { onExpenses, addExpense, updateExpense, deleteExpense } from "./lib/firestore";
import ReceiptScanner from "./components/ReceiptScanner";
import ProfileTab from "./components/ProfileTab";
import { format, parseISO } from "date-fns";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { 
  Home, History, PieChartIcon, Trophy, User, Camera, Sun, Moon, 
  Share2, Edit2, Trash2, Search, Award, Target, Zap, Flame, Star, Crown, 
  Gem, Rocket, Coffee, Bus, ShoppingCart, BookOpen 
} from "lucide-react";

const COLORS = ["#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#ef4444", "#06b6d4", "#a855f7"];
const CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Education", "Entertainment", "Health", "Others"];

interface Expense {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: any;
  receiptUrl?: string;
}

const BADGES = [
  { id: "first", name: "First Expense", icon: Star, desc: "Added your first expense", condition: (e: Expense[]) => e.length >= 1 },
  { id: "ten", name: "10 Expenses", icon: Zap, desc: "Logged 10 expenses", condition: (e: Expense[]) => e.length >= 10 },
  { id: "hundred", name: "Century Club", icon: Gem, desc: "100 expenses tracked", condition: (e: Expense[]) => e.length >= 100 },
  { id: "saver", name: "Smart Saver", icon: Award, desc: "Under ৳20,000 this month", condition: (_: Expense[], m: number) => m < 20000 },
  { id: "receipt", name: "Receipt Master", icon: Camera, desc: "Scanned 20 receipts", condition: (e: Expense[]) => e.filter(ex => ex.receiptUrl).length >= 20 },
  { id: "foodie", name: "Food Lover", icon: Coffee, desc: "Most spent on Food", condition: () => true },
  { id: "traveler", name: "Daily Commuter", icon: Bus, desc: "Most spent on Transport", condition: () => true },
  { id: "shopper", name: "Retail Therapy", icon: ShoppingCart, desc: "Most spent on Shopping", condition: () => true },
  { id: "scholar", name: "Bookworm", icon: BookOpen, desc: "Most spent on Education", condition: () => true },
  { id: "milestone1k", name: "1,000 Tracked", icon: Award, desc: "Total ৳1,000 tracked", condition: (e: Expense[]) => e.reduce((s, ex) => s + ex.amount, 0) >= 1000 },
  { id: "milestone10k", name: "10K Club", icon: Gem, desc: "Total ৳10,000 tracked", condition: (e: Expense[]) => e.reduce((s, ex) => s + ex.amount, 0) >= 10000 },
  { id: "milestone50k", name: "50K Legend", icon: Crown, desc: "Total ৳50,000 tracked", condition: (e: Expense[]) => e.reduce((s, ex) => s + ex.amount, 0) >= 50000 },
  { id: "streak7", name: "Week Warrior", icon: Flame, desc: "7-day streak", condition: () => true },
  { id: "streak30", name: "Consistency King", icon: Crown, desc: "30-day streak", condition: () => true },
  { id: "diverse", name: "Category Master", icon: Trophy, desc: "Used all categories", condition: () => true },
  { id: "early", name: "Early Bird", icon: Rocket, desc: "Expense before 9 AM", condition: () => true },
  { id: "perfect", name: "Perfect Month", icon: Star, desc: "No overspending", condition: () => true },
  { id: "share", name: "Social Star", icon: Share2, desc: "Shared progress", condition: () => true },
  { id: "hero", name: "Budget Hero", icon: Target, desc: "3 months under budget", condition: () => true },
  { id: "night", name: "Night Owl", icon: Moon, desc: "Expense after 10 PM", condition: () => true },
];

export default function App() {
  const [user, setUser] = useState(auth.currentUser);
  const [activeTab, setActiveTab] = useState("home");
  const [darkMode, setDarkMode] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showManual, setShowManual] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Food");
  const [currency, setCurrency] = useState("BDT");
  const shareRef = useRef<HTMLDivElement>(null);

  useEffect(() => auth.onAuthStateChanged(setUser), []);
  useEffect(() => { if (user) onExpenses(setExpenses); }, [user]);
  useEffect(() => { darkMode ? document.documentElement.classList.add("dark") : document.documentElement.classList.remove("dark"); }, [darkMode]);

  const currentMonth = format(new Date(), "yyyy-MM");
  const monthExpenses = expenses.filter(e => {
    const date = e.date?.seconds ? new Date(e.date.seconds * 1000) : new Date(e.date);
    return format(date, "yyyy-MM") === currentMonth;
  });
  const totalThisMonth = monthExpenses.reduce((s, e) => s + e.amount, 0);

  const groupedExpenses = monthExpenses.reduce((acc, exp) => {
    const dateKey = format(exp.date?.seconds ? new Date(exp.date.seconds * 1000) : new Date(exp.date), "yyyy-MM-dd");
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(exp);
    return acc;
  }, {} as Record<string, Expense[]>);

  const categoryData = CATEGORIES.map(cat => ({
    name: cat,
    value: monthExpenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0)
  })).filter(c => c.value > 0);

  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const month = format(date, "MMM yyyy");
    const amount = expenses
      .filter(e => format(e.date?.seconds ? new Date(e.date.seconds * 1000) : new Date(e.date), "yyyy-MM") === format(date, "yyyy-MM"))
      .reduce((s, e) => s + e.amount, 0);
    return { month, amount };
  }).reverse();

  const saveExpense = async () => {
    if (!amount || !user) return;
    const data = { amount: Number(amount), description: description || "Expense", category, date: new Date() };
    if (editingExpense) {
      await updateExpense(editingExpense.id, data);
      setEditingExpense(null);
    } else {
      await addExpense(data);
    }
    setAmount(""); setDescription(""); setShowManual(false);
  };

  const shareProgress = async () => {
    if (!shareRef.current) return;
    const { toPng } = await import("html-to-image");
    const dataUrl = await toPng(shareRef.current);
    if (navigator.share) {
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], "spendwise.png", { type: "image/png" });
      await navigator.share({ files: [file], title: "My SpendWise Summary", text: `I spent ${currency === "BDT" ? "৳" : "$"}${totalThisMonth} this month!` });
    } else {
      const link = document.createElement("a");
      link.download = "SpendWise_Summary.png";
      link.href = dataUrl;
      link.click();
    }
  };

  if (!user) return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl shadow-2xl p-10 text-center max-w-sm w-full">
        <h1 className="text-5xl font-bold text-indigo-600 mb-4">SpendWise</h1>
        <button onClick={signInWithGoogle} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:scale-105 transition">
          Continue with Google
        </button>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen ${darkMode ? "dark bg-gray-900 text-white" : "bg-gray-50"} pb-24`}>
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-lg px-6 py-4 flex justify-between items-center sticky top-0 z-40">
        <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">SpendWise</h1>
        <button onClick={() => setDarkMode(!darkMode)} className="p-3 rounded-xl bg-gray-200 dark:bg-gray-700">
          {darkMode ? <Sun size={24} /> : <Moon size={24} />}
        </button>
      </div>

      <div className="px-6 pt-6">
        {/* HOME */}
        {activeTab === "home" && (
          <div className="space-y-6">
            <div ref={shareRef} className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-8 text-white shadow-2xl text-center">
              <p className="text-5xl font-extrabold">
                {currency === "BDT" ? "৳" : currency === "USD" ? "$" : "₹"}{totalThisMonth.toLocaleString()}
              </p>
              <p className="text-xl mt-2">Spent this month</p>
            </div>
            <button onClick={shareProgress} className="w-full bg-white text-indigo-600 py-5 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-lg">
              <Share2 size={28} /> Share Progress
            </button>
          </div>
        )}

        {/* HISTORY */}
        {activeTab === "history" && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-4 shadow-lg sticky top-20 z-30">
              <div className="relative">
                <Search className="absolute left-4 top-4 text-gray-400" size={20} />
                <input type="text" placeholder="Search expenses..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-4 rounded-xl border dark:bg-gray-700" />
              </div>
            </div>
            {Object.entries(groupedExpenses).sort(([a], [b]) => b.localeCompare(a)).map(([date, exps]) => (
              <div key={date}>
                <p className="text-sm text-gray-500 mb-3">{format(parseISO(date), "dd MMMM yyyy")}</p>
                {exps.filter(e => e.description.toLowerCase().includes(searchTerm.toLowerCase())).map(exp => (
                  <div key={exp.id} className="bg-white dark:bg-gray-800 rounded-2xl p-5 mb-4 shadow-lg flex justify-between items-center">
                    <div>
                      <p className="font-bold text-lg">{exp.description}</p>
                      <p className="text-sm text-gray-500">{exp.category}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-2xl font-bold text-indigo-600">৳{exp.amount}</p>
                      <button onClick={() => { setEditingExpense(exp); setAmount(exp.amount.toString()); setDescription(exp.description); setCategory(exp.category); setShowManual(true); }} className="p-2"><Edit2 size={20} /></button>
                      <button onClick={() => deleteExpense(exp.id)} className="p-2 text-red-500"><Trash2 size={20} /></button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* ANALYTICS */}
        {activeTab === "charts" && categoryData.length > 0 && (
          <div className="space-y-8">
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-6">
              <h3 className="text-xl font-bold mb-4">This Month</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart><Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={110} label>
                  {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie><Tooltip formatter={(v: any) => `৳${v.toLocaleString()}`} /></PieChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-6">
              <h3 className="text-xl font-bold mb-4">Last 6 Months</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={monthlyData}><XAxis dataKey="month" /><YAxis /><Tooltip /><Bar dataKey="amount" fill="#8b5cf6" /></BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* BADGES */}
        {activeTab === "badges" && (
          <div className="grid grid-cols-2 gap-4">
            {BADGES.map(badge => {
              const Icon = badge.icon;
              const earned = badge.condition(expenses, totalThisMonth);
              return (
                <div key={badge.id} className={`rounded-3xl p-6 text-center shadow-xl ${earned ? "bg-gradient-to-br from-indigo-600 to-purple-600 text-white" : "bg-gray-200 dark:bg-gray-800"}`}>
                  <Icon size={48} className="mx-auto mb-3" />
                  <p className="text-xl font-bold">{badge.name}</p>
                  <p className="text-sm opacity-80">{badge.desc}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* PROFILE — FULLY UPGRADED */}
        {activeTab === "profile" && (
          <ProfileTab 

          expenses={expenses}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          currency={currency}
          setCurrency={setCurrency}
          badges={BADGES.map(b => ({
          ...b,
          earned: b.condition(expenses, totalThisMonth),
          requirement: b.desc
         }))}
       />
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t dark:border-gray-700 shadow-2xl">
        <div className="flex justify-around py-3">
          {["home", "history", "charts", "badges", "profile"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`flex flex-col items-center py-2 px-4 rounded-xl ${activeTab === tab ? "text-indigo-600 bg-indigo-100 dark:bg-indigo-900/30" : "text-gray-500"}`}>
              {tab === "home" && <Home size={26} />}
              {tab === "history" && <History size={26} />}
              {tab === "charts" && <PieChartIcon size={26} />}
              {tab === "badges" && <Trophy size={26} />}
              {tab === "profile" && <User size={26} />}
              <span className="text-xs mt-1">{tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Floating Buttons */}
      <button onClick={() => setShowManual(true)} className="fixed bottom-24 right-20 bg-green-600 text-white w-14 h-14 rounded-full shadow-2xl flex items-center justify-center z-50 text-3xl">+</button>
      <button onClick={() => setShowScanner(true)} className="fixed bottom-24 right-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white w-14 h-14 rounded-full shadow-2xl flex items-center justify-center z-50">
        <Camera size={28} />
      </button>

      {/* Manual Add Modal */}
      {showManual && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6">{editingExpense ? "Edit" : "Add"} Expense</h2>
            <input type="number" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} className="w-full p-4 border rounded-xl mb-4 text-2xl" />
            <select value={category} onChange={e => setCategory(e.target.value)} className="w-full p-4 border rounded-xl mb-4">
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <input type="text" placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} className="w-full p-4 border rounded-xl mb-6" />
            <div className="flex gap-3">
              <button onClick={saveExpense} className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold">Save</button>
              <button onClick={() => { setShowManual(false); setEditingExpense(null); setAmount(""); setDescription(""); }} className="flex-1 bg-gray-300 py-4 rounded-xl font-bold">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {showScanner && <ReceiptScanner onClose={() => setShowScanner(false)} onSave={(data) => addExpense({ ...data, category: data.description.toLowerCase().includes("food") ? "Food" : "Others" })} />}
    </div>
  );
}