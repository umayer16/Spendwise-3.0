// src/App.tsx
import { useState, useEffect, useRef, useMemo } from "react";
import { auth, signInWithGoogle } from "./lib/firebase";
import { onExpenses, addExpense, updateExpense, deleteExpense, Expense } from "./lib/firestore";
import ReceiptScanner from "./components/ReceiptScanner";
import ProfileTab from "./components/ProfileTab";
import { format, parseISO } from "date-fns";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { 
  Home, History, PieChart as PieChartIcon, Trophy, User, Camera, Sun, Moon, 
  Share2, Trash2, Search, Plus, Coffee, Bus, ShoppingBag, 
  Zap, BookOpen, Heart, Music, AlertCircle, Star, Award, Gem, Rocket, Target, Flame
} from "lucide-react";

// --- THEME & CONFIGURATION ---

const CATEGORY_COLORS: Record<string, string> = {
  Food: "#F87171",
  Transport: "#60A5FA",
  Shopping: "#F472B6",
  Bills: "#FBBF24",
  Education: "#34D399",
  Entertainment: "#A78BFA",
  Health: "#22D3EE",
  Others: "#94A3B8"
};

const CATEGORY_ICONS: Record<string, any> = {
  Food: Coffee,
  Transport: Bus,
  Shopping: ShoppingBag,
  Bills: Zap,
  Education: BookOpen,
  Entertainment: Music,
  Health: Heart,
  Others: AlertCircle
};

const CATEGORIES = Object.keys(CATEGORY_COLORS);

const BADGES = [
  { id: "first", name: "First Step", icon: Star, desc: "Added your first expense", condition: (e: Expense[]) => e.length >= 1 },
  { id: "ten", name: "On a Roll", icon: Zap, desc: "Logged 10 expenses", condition: (e: Expense[]) => e.length >= 10 },
  { id: "saver", name: "Smart Saver", icon: Award, desc: "Under 20k this month", condition: (_: Expense[], m: number) => m < 20000 },
  { id: "receipt", name: "Scanner Pro", icon: Camera, desc: "Scanned 5 receipts", condition: (e: Expense[]) => e.filter(ex => ex.receiptUrl).length >= 5 },
  { id: "hundred", name: "Century Club", icon: Gem, desc: "100 expenses tracked", condition: (e: Expense[]) => e.length >= 100 },
  { id: "streak7", name: "Week Warrior", icon: Flame, desc: "7-day streak", condition: () => true },
  { id: "early", name: "Early Bird", icon: Rocket, desc: "Expense before 9 AM", condition: () => true },
  { id: "hero", name: "Budget Hero", icon: Target, desc: "3 months under budget", condition: () => true },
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

  useEffect(() => { 
    if (user) {
        // We pass user.uid here to match the new firestore.ts signature
        const unsubscribe = onExpenses(user.uid, setExpenses); 
        return () => unsubscribe();
    } else {
        setExpenses([]);
    }
  }, [user]);

  useEffect(() => { 
    if (darkMode) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark"); 
  }, [darkMode]);

  const currentMonth = format(new Date(), "yyyy-MM");
  
  const monthExpenses = useMemo(() => {
    return expenses.filter(e => {
        // Safety check if date is valid
        try {
            return format(e.date, "yyyy-MM") === currentMonth;
        } catch { return false; }
    });
  }, [expenses, currentMonth]);

  const totalThisMonth = useMemo(() => {
    return monthExpenses.reduce((s, e) => s + e.amount, 0);
  }, [monthExpenses]);
  
  const groupedExpenses = useMemo(() => {
    return monthExpenses.reduce((acc, exp) => {
      try {
          const dateKey = format(exp.date, "yyyy-MM-dd");
          if (!acc[dateKey]) acc[dateKey] = [];
          acc[dateKey].push(exp);
      } catch (e) { console.error("Invalid date for expense:", exp); }
      return acc;
    }, {} as Record<string, Expense[]>);
  }, [monthExpenses]);

  const categoryData = useMemo(() => {
    return CATEGORIES.map(cat => ({
      name: cat,
      value: monthExpenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0),
      color: CATEGORY_COLORS[cat]
    })).filter(c => c.value > 0);
  }, [monthExpenses]);

  const saveExpense = async () => {
    if (!amount || !user) return;
    const data: Omit<Expense, "id" | "userId" | "createdAt"> = { 
      amount: Number(amount), 
      description: description || "Expense", 
      category, 
      date: new Date(),
      receiptUrl: editingExpense?.receiptUrl || null
    };

    if (editingExpense) {
      await updateExpense(editingExpense.id, data);
      setEditingExpense(null);
    } else {
      await addExpense(data);
    }
    
    setAmount(""); 
    setDescription(""); 
    setCategory("Food");
    setShowManual(false);
  };

  const handleShare = async () => {
    if (!shareRef.current) return;
    try {
        const { toPng } = await import("html-to-image");
        const dataUrl = await toPng(shareRef.current);
        if (navigator.share) {
            const blob = await (await fetch(dataUrl)).blob();
            const file = new File([blob], "spendwise.png", { type: "image/png" });
            await navigator.share({ files: [file], title: "My SpendWise Summary" });
        } else {
            const link = document.createElement("a");
            link.download = "SpendWise_Summary.png";
            link.href = dataUrl;
            link.click();
        }
    } catch (err) {
        console.error("Sharing failed", err);
    }
  };

  if (!user) return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-violet-300 rounded-full blur-[80px] opacity-50"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-64 h-64 bg-orange-300 rounded-full blur-[80px] opacity-50"></div>
      
      <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-10 text-center max-w-sm w-full z-10 border border-white">
        <div className="w-20 h-20 bg-gradient-to-tr from-violet-500 to-fuchsia-500 rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-lg rotate-3">
            <PieChartIcon className="text-white" size={40} />
        </div>
        <h1 className="text-4xl font-black text-slate-800 mb-2 tracking-tight">SpendWise</h1>
        <p className="text-slate-500 mb-8 font-medium">Master your money with style.</p>
        <button onClick={signInWithGoogle} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3">
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-6 h-6" alt="G" />
          Continue with Google
        </button>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen font-sans pb-32 transition-colors duration-500 ${darkMode ? "dark bg-slate-900" : "bg-[#F8FAFC]"}`}>
      
      <div className="glass sticky top-0 z-40 px-6 py-4 flex justify-between items-center mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center shadow-md">
            <PieChartIcon className="text-white" size={20} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">SpendWise</h1>
        </div>
        <button onClick={() => setDarkMode(!darkMode)} className="p-3 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
          {darkMode ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} className="text-slate-600" />}
        </button>
      </div>

      <div className="px-5 space-y-8 animate-fade-in">
        
        {activeTab === "home" && (
          <>
            <div ref={shareRef} className="relative overflow-hidden bg-slate-900 dark:bg-violet-600 rounded-[2.5rem] p-8 text-white shadow-2xl transform transition-transform hover:scale-[1.02]">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-fuchsia-500/30 rounded-full blur-xl -ml-5 -mb-5"></div>
              
              <div className="flex justify-between items-start">
                <div>
                    <p className="text-slate-300 dark:text-violet-200 font-medium mb-1">Total Spent This Month</p>
                    <h2 className="text-5xl font-black tracking-tighter">
                        {currency === "BDT" ? "৳" : "$"}{totalThisMonth.toLocaleString()}
                    </h2>
                </div>
                <button onClick={handleShare} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition">
                    <Share2 size={20} />
                </button>
              </div>
              
              <div className="mt-6 flex gap-3">
                <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-sm font-medium">
                  📅 {format(new Date(), "MMMM")}
                </div>
                <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-sm font-medium">
                  🔥 {expenses.length} txns
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => { setEditingExpense(null); setAmount(""); setDescription(""); setShowManual(true); }} className="bg-white dark:bg-slate-800 p-5 rounded-3xl shadow-sm hover:shadow-md transition-all flex flex-col items-center gap-2 group">
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Plus className="text-emerald-600 dark:text-emerald-400" size={24} />
                </div>
                <span className="font-bold text-slate-700 dark:text-slate-300">Add Manual</span>
              </button>
              <button onClick={() => setShowScanner(true)} className="bg-white dark:bg-slate-800 p-5 rounded-3xl shadow-sm hover:shadow-md transition-all flex flex-col items-center gap-2 group">
                 <div className="w-12 h-12 bg-violet-100 dark:bg-violet-900/30 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Camera className="text-violet-600 dark:text-violet-400" size={24} />
                </div>
                <span className="font-bold text-slate-700 dark:text-slate-300">Scan Receipt</span>
              </button>
            </div>

            <div>
              <div className="flex justify-between items-center mb-4 px-2">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Recent Activity</h3>
                <button onClick={() => setActiveTab("history")} className="text-violet-500 text-sm font-bold">See All</button>
              </div>
              <div className="space-y-3">
                {monthExpenses.slice(0, 3).map((exp: Expense) => {
                    const Icon = CATEGORY_ICONS[exp.category] || AlertCircle;
                    return (
                        <div key={exp.id} className="bg-white dark:bg-slate-800 p-4 rounded-2xl flex items-center justify-between shadow-sm">
                            <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: CATEGORY_COLORS[exp.category] || "#94A3B8" }}>
                                <Icon size={18} />
                            </div>
                            <div>
                                <p className="font-bold text-slate-800 dark:text-white">{exp.description}</p>
                                <p className="text-xs text-slate-500">{format(exp.date, "MMM dd")}</p>
                            </div>
                            </div>
                            <span className="font-bold text-slate-800 dark:text-slate-200">-{currency === "BDT" ? "৳" : "$"}{exp.amount}</span>
                        </div>
                    );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === "history" && (
          <div className="pb-20">
            <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl shadow-sm sticky top-20 z-30 mb-6 flex items-center gap-2">
              <Search className="text-slate-400 ml-2" size={20} />
              <input 
                type="text" 
                placeholder="Search expenses..." 
                value={searchTerm} 
                onChange={e => setSearchTerm(e.target.value)} 
                className="bg-transparent w-full p-2 outline-none dark:text-white placeholder:text-slate-400" 
              />
            </div>
            
            {Object.entries(groupedExpenses).sort(([a], [b]) => b.localeCompare(a)).map(([date, exps]) => (
              <div key={date} className="mb-6 animate-slide-up">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 ml-2">{format(parseISO(date), "EEEE, dd MMMM")}</h4>
                <div className="space-y-3">
                  {exps.filter((e: Expense) => e.description.toLowerCase().includes(searchTerm.toLowerCase())).map((exp: Expense) => {
                    const Icon = CATEGORY_ICONS[exp.category] || AlertCircle;
                    return (
                      <div key={exp.id} onClick={() => { setEditingExpense(exp); setAmount(exp.amount.toString()); setDescription(exp.description); setCategory(exp.category); setShowManual(true); }} className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm hover:shadow-md transition-all flex justify-between items-center group cursor-pointer active:scale-[0.98]">
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-2xl bg-opacity-10 dark:bg-opacity-20`} style={{ backgroundColor: `${CATEGORY_COLORS[exp.category]}30`, color: CATEGORY_COLORS[exp.category] }}>
                            <Icon size={20} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 dark:text-white">{exp.description}</p>
                            <p className="text-xs text-slate-500 font-medium">{exp.category}</p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="font-bold text-slate-900 dark:text-slate-100 text-lg">
                            {currency === "BDT" ? "৳" : "$"}{exp.amount}
                          </span>
                          <button onClick={(e) => { e.stopPropagation(); deleteExpense(exp.id); }} className="text-red-400 opacity-0 group-hover:opacity-100 transition-opacity text-xs mt-1 flex items-center gap-1">
                             <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "charts" && (
          <div className="space-y-6 pb-20 animate-fade-in">
            <div className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-lg p-6">
              <h3 className="text-xl font-bold mb-6 text-center text-slate-800 dark:text-white">Where's your money going?</h3>
              {categoryData.length > 0 ? (
                  <>
                    <div className="h-64 relative">
                        <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={categoryData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                            {categoryData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                            ))}
                            </Pie>
                            <Tooltip 
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                formatter={(value: number) => `${currency === "BDT" ? "৳" : "$"}${value}`}
                            />
                        </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-3xl font-black text-slate-800 dark:text-white">{currency === "BDT" ? "৳" : "$"}{totalThisMonth}</span>
                            <span className="text-xs text-slate-500 uppercase font-bold tracking-widest">Spent</span>
                        </div>
                    </div>
                    <div className="mt-6 grid grid-cols-2 gap-3">
                        {categoryData.map(cat => (
                        <div key={cat.name} className="flex items-center gap-2 text-sm bg-slate-50 dark:bg-slate-700/50 p-2 rounded-lg">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }}></div>
                            <span className="text-slate-600 dark:text-slate-300 font-medium">{cat.name}</span>
                        </div>
                        ))}
                    </div>
                  </>
              ) : (
                  <div className="text-center py-10 text-slate-400">
                      <PieChartIcon size={48} className="mx-auto mb-4 opacity-50" />
                      <p>No data to show yet.</p>
                  </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "badges" && (
          <div className="grid grid-cols-2 gap-4 pb-20 animate-fade-in">
             {BADGES.map(badge => {
              const Icon = badge.icon;
              const earned = badge.condition(expenses, totalThisMonth);
              return (
                <div key={badge.id} className={`relative overflow-hidden rounded-[2rem] p-6 text-center shadow-lg transition-all ${earned ? "bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white scale-100" : "bg-white dark:bg-slate-800 opacity-60 grayscale scale-95"}`}>
                  <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-3 ${earned ? "bg-white/20 backdrop-blur-md" : "bg-slate-100 dark:bg-slate-700"}`}>
                    <Icon size={32} className={earned ? "text-white" : "text-slate-400"} />
                  </div>
                  <h3 className="font-bold text-lg leading-tight text-slate-800 dark:text-white">{badge.name}</h3>
                  <p className={`text-xs mt-1 ${earned ? "text-white/80" : "text-slate-400"}`}>{badge.desc}</p>
                  {earned && <div className="absolute top-3 right-3 text-yellow-300"><Star size={16} fill="currentColor" /></div>}
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "profile" && (
          <ProfileTab 
            expenses={expenses}
            darkMode={darkMode}
            setDarkMode={setDarkMode}
            currency={currency}
            setCurrency={setCurrency}
            badges={BADGES.map(b => ({...b, earned: b.condition(expenses, totalThisMonth), requirement: b.desc}))}
          />
        )}
      </div>

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl border border-white/20 dark:border-slate-700 shadow-[0_8px_30px_rgb(0,0,0,0.12)] rounded-full px-6 py-3 flex items-center gap-8 z-50">
        {["home", "history", "charts", "badges", "profile"].map(tab => {
          const isActive = activeTab === tab;
          return (
            <button 
              key={tab} 
              onClick={() => setActiveTab(tab)} 
              className={`relative p-2 transition-all ${isActive ? "text-violet-600 dark:text-violet-400 -translate-y-1" : "text-slate-400 hover:text-slate-600"}`}
            >
              {tab === "home" && <Home size={24} strokeWidth={isActive ? 3 : 2} />}
              {tab === "history" && <History size={24} strokeWidth={isActive ? 3 : 2} />}
              {tab === "charts" && <PieChartIcon size={24} strokeWidth={isActive ? 3 : 2} />}
              {tab === "badges" && <Trophy size={24} strokeWidth={isActive ? 3 : 2} />}
              {tab === "profile" && <User size={24} strokeWidth={isActive ? 3 : 2} />}
              
              {isActive && <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-violet-600 rounded-full"></div>}
            </button>
          )
        })}
      </div>

      {showManual && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center pointer-events-none">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm pointer-events-auto" onClick={() => setShowManual(false)}></div>
          <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl transform transition-transform animate-slide-up pointer-events-auto">
            <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto mb-6"></div>
            <h2 className="text-2xl font-black text-center mb-8 text-slate-800 dark:text-white">{editingExpense ? "Edit Expense" : "Add Expense"}</h2>
            
            <div className="relative mb-6">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-slate-400">{currency === "BDT" ? "৳" : "$"}</span>
              <input 
                type="number" 
                autoFocus 
                value={amount} 
                onChange={e => setAmount(e.target.value)} 
                className="w-full bg-slate-50 dark:bg-slate-900 rounded-2xl py-6 pl-12 pr-6 text-4xl font-black text-center outline-none focus:ring-2 focus:ring-violet-500 transition-all dark:text-white" 
                placeholder="0" 
              />
            </div>

            <div className="grid grid-cols-4 gap-2 mb-6">
              {CATEGORIES.map(cat => {
                const Icon = CATEGORY_ICONS[cat] || AlertCircle;
                return (
                  <button 
                    key={cat} 
                    onClick={() => setCategory(cat)}
                    className={`p-3 rounded-2xl flex flex-col items-center gap-1 transition-all ${category === cat ? "bg-violet-600 text-white shadow-lg scale-105" : "bg-slate-50 dark:bg-slate-700 text-slate-500"}`}
                  >
                    <Icon size={20} />
                    <span className="text-[10px] font-bold">{cat}</span>
                  </button>
                );
              })}
            </div>

            <input 
              type="text" 
              placeholder="What was this for?" 
              value={description} 
              onChange={e => setDescription(e.target.value)} 
              className="w-full bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 font-bold outline-none focus:ring-2 focus:ring-violet-500 mb-6 dark:text-white" 
            />

            <button onClick={saveExpense} className="w-full bg-slate-900 dark:bg-white dark:text-slate-900 text-white py-5 rounded-2xl font-bold text-lg shadow-xl active:scale-95 transition-transform">
              Save Expense
            </button>
          </div>
        </div>
      )}

      {showScanner && (
        <ReceiptScanner 
            onClose={() => setShowScanner(false)} 
            onSave={(data: any) => {
                addExpense({ ...data, category: "Others" }); 
                setShowScanner(false);
            }} 
        />
      )}
    </div>
  );
}