// src/components/ProfileTab.tsx — FINAL FIXED VERSION
import { useState, useRef } from "react";
import { auth } from "../lib/firebase";
import { format } from "date-fns";
import { Expense } from "../lib/firestore"; // <--- IMPORT SHARED INTERFACE
import { 
  User, Camera, Sun, Moon, Globe, Bell, Download, Upload, 
  Trash2, LogOut, Lock, Settings, Edit2, X, Check 
} from "lucide-react";

const CURRENCIES = [
  { code: "BDT", symbol: "৳", rate: 1 },
  { code: "USD", symbol: "$", rate: 0.0082 },
  { code: "EUR", symbol: "€", rate: 0.0091 },
  { code: "INR", symbol: "₹", rate: 0.69 },
  { code: "GBP", symbol: "£", rate: 0.0078 },
];

// REMOVED local Expense interface to avoid conflict
// interface Expense { ... } 

interface Badge { id: string; name: string; icon: any; desc: string; earned: boolean; requirement: string; }

export default function ProfileTab({ 
  expenses, 
  darkMode, 
  setDarkMode, 
  currency, 
  setCurrency,
  badges 
}: { 
  expenses: Expense[]; // Uses the imported type (compatible with null)
  darkMode: boolean; 
  setDarkMode: (v: boolean) => void;
  currency: string;
  setCurrency: (c: string) => void;
  badges: Badge[];
}) {
  const user = auth.currentUser;
  const [name, setName] = useState(user?.displayName || "User");
  const [photo, setPhoto] = useState(user?.photoURL || "");
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(name);
  const [showBadgeModal, setShowBadgeModal] = useState<Badge | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const convert = (amount: number) => {
    const rate = CURRENCIES.find(c => c.code === currency)?.rate || 1;
    return (amount * rate).toFixed(2);
  };

  const totalTracked = expenses.reduce((s, e) => s + e.amount, 0);
  const scannedCount = expenses.filter(e => e.receiptUrl).length;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const exportData = () => {
    const data = { expenses, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `spendwise-backup-${format(new Date(), "yyyy-MM-dd")}.json`;
    a.click();
  };

  return (
    <div className="space-y-8 pb-32">
      {/* User Info */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-8 text-white text-center shadow-2xl">
        <div className="relative inline-block">
          <div className="w-32 h-32 rounded-full overflow-hidden bg-white/20 backdrop-blur mx-auto">
            {photo ? <img src={photo} alt="Profile" className="w-full h-full object-cover" /> : <User size={60} className="w-full h-full p-8" />}
          </div>
          <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 bg-white text-indigo-600 rounded-full p-3 shadow-lg">
            <Camera size={20} />
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
        </div>
        {editingName ? (
          <div className="flex items-center justify-center gap-2 mt-4">
            <input value={tempName} onChange={e => setTempName(e.target.value)} className="px-4 py-2 rounded-xl text-black" autoFocus />
            <button onClick={() => { setName(tempName); setEditingName(false); }}><Check className="text-green-300" size={24} /></button>
            <button onClick={() => { setTempName(name); setEditingName(false); }}><X className="text-red-300" size={24} /></button>
          </div>
        ) : (
          <h2 className="text-3xl font-bold mt-4 flex items-center justify-center gap-3">
            {name} <button onClick={() => { setTempName(name); setEditingName(true); }}><Edit2 size={20} /></button>
          </h2>
        )}
        <p className="text-lg opacity-90">{user?.email}</p>
        <p className="text-sm mt-2">Member since {user?.metadata.creationTime ? format(new Date(user.metadata.creationTime), "MMM yyyy") : "Recently"}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl text-center">
          <p className="text-3xl font-bold text-indigo-600">
            {CURRENCIES.find(c => c.code === currency)?.symbol}{convert(totalTracked)}
          </p>
          <p className="text-sm text-gray-500">Total Tracked</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl text-center">
          <p className="text-3xl font-bold text-purple-600">{expenses.length}</p>
          <p className="text-sm text-gray-500">Expenses</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl text-center">
          <p className="text-3xl font-bold text-green-600">{scannedCount}</p>
          <p className="text-sm text-gray-500">Receipts Scanned</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl text-center">
          <p className="text-3xl font-bold text-orange-600">{badges.filter(b => b.earned).length}/{badges.length}</p>
          <p className="text-sm text-gray-500">Badges Earned</p>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Badges</h3>
          <div className="w-32 h-3 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-indigo-600 to-purple-600" style={{ width: `${(badges.filter(b => b.earned).length / badges.length) * 100}%` }} />
          </div>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {badges.map(badge => {
            const Icon = badge.icon;
            return (
              <button key={badge.id} onClick={() => setShowBadgeModal(badge)} className={`rounded-2xl p-4 ${badge.earned ? "bg-gradient-to-br from-indigo-600 to-purple-600 text-white" : "bg-gray-200 dark:bg-gray-700"}`}>
                <Icon size={32} className="mx-auto" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Settings */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold">Settings</h3>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl divide-y dark:divide-gray-700">
          <button className="w-full px-6 py-5 flex items-center justify-between">
            <div className="flex items-center gap-4"><Sun size={24} /> <span>Theme</span></div>
            <button onClick={() => setDarkMode(!darkMode)} className="flex items-center gap-2">
              {darkMode ? <Moon size={20} /> : <Sun size={20} />} {darkMode ? "Dark" : "Light"}
            </button>
          </button>

          <button className="w-full px-6 py-5 flex items-center justify-between">
            <div className="flex items-center gap-4"><Globe size={24} /> <span>Currency</span></div>
            <select value={currency} onChange={e => setCurrency(e.target.value)} className="bg-transparent text-right pr-2">
              {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.symbol} {c.code}</option>)}
            </select>
          </button>

          <button className="w-full px-6 py-5 flex items-center gap-4"><Bell size={24} /> <span>Daily Reminder</span></button>
          <button className="w-full px-6 py-5 flex items-center gap-4"><Settings size={24} /> <span>Categories</span></button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl divide-y dark:divide-gray-700">
          <button onClick={exportData} className="w-full px-6 py-5 flex items-center gap-4"><Download size={24} /> <span>Backup Data</span></button>
          <button className="w-full px-6 py-5 flex items-center gap-4"><Upload size={24} /> <span>Restore Data</span></button>
          <button className="w-full px-6 py-5 flex items-center gap-4 text-red-500"><Trash2 size={24} /> <span>Clear All Data</span></button>
          <button className="w-full px-6 py-5 flex items-center gap-4 text-red-600"><Lock size={24} /> <span>Delete Account</span></button>
        </div>

        <button onClick={() => auth.signOut()} className="w-full bg-red-600 text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-lg">
          <LogOut size={24} /> Logout
        </button>
      </div>

      {/* Badge Modal */}
      {showBadgeModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-6" onClick={() => setShowBadgeModal(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 max-w-sm w-full text-center" onClick={e => e.stopPropagation()}>
            <div className={`w-32 h-32 mx-auto rounded-full ${showBadgeModal.earned ? "bg-gradient-to-br from-indigo-600 to-purple-600" : "bg-gray-300"} flex items-center justify-center`}>
              <showBadgeModal.icon size={64} className="text-white" />
            </div>
            <h3 className="text-2xl font-bold mt-6">{showBadgeModal.name}</h3>
            <p className="text-gray-600 mt-2">{showBadgeModal.desc}</p>
            <p className="text-sm text-gray-500 mt-4">Requirement: {showBadgeModal.requirement}</p>
            <button onClick={() => setShowBadgeModal(null)} className="mt-8 bg-indigo-600 text-white px-8 py-3 rounded-xl">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}