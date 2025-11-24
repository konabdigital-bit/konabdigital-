
import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { Transaction, Budget, SavingsGoal, AppUser, UserProfile, AppSettings, UserData } from '../types';
import { db } from '../services/database';

interface FinanceContextType {
  user: AppUser | null;
  profile: UserProfile | null;
  settings: AppSettings | null;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, name: string) => Promise<void>;
  logout: () => void;
  updateUserProfile: (data: Partial<UserProfile>) => void;
  updateUserSettings: (data: Partial<AppSettings>) => void;
  
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  
  budgets: Budget[];
  updateBudget: (budget: Budget) => void;
  
  goals: SavingsGoal[];
  addGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  updateGoal: (goal: SavingsGoal) => void;
  deleteGoal: (id: string) => void;
  
  balance: number;
  totalIncome: number;
  totalExpenses: number;
  currency: string;
  setCurrency: (c: string) => void;
  formatCurrency: (amount: number) => string;
  
  exportData: () => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};

export const FinanceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Auth State
  const [user, setUser] = useState<AppUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);

  // Data State
  const [data, setData] = useState<UserData>({
    transactions: [],
    budgets: [],
    goals: []
  });

  // 1. Check for active session on Mount
  useEffect(() => {
    const sessionUser = localStorage.getItem('konab_session_token');
    if (sessionUser) {
      try {
        // Dans une vraie app, ceci serait un JWT. Ici on stocke l'objet user chiffré
        const parsedUser = JSON.parse(sessionUser);
        
        // Verify user still exists in DB and is active
        // Note: in a real app, verify token signature
        const profileData = db.users.getProfile(parsedUser.id);
        const settingsData = db.users.getSettings(parsedUser.id);
        
        if (profileData) {
            setUser(parsedUser);
            setProfile(profileData);
            setSettings(settingsData || null);
            loadUserData(parsedUser.id);
        } else {
            logout(); // Invalid session
        }
      } catch (e) {
        logout();
      }
    }
  }, []);

  // 2. Helper to load data from DB
  const loadUserData = (userId: string) => {
    const userSpecificData = db.data.get(userId);
    setData(userSpecificData);
  };

  // 3. Auto-save Data changes to DB (Sync System)
  useEffect(() => {
    if (user) {
        db.data.save(user.id, data);
    }
  }, [data, user]);

  // --- AUTH ACTIONS ---

  const login = async (email: string, pass: string) => {
    try {
        const authenticatedUser = await db.users.login(email, pass);
        setUser(authenticatedUser);
        setProfile(db.users.getProfile(authenticatedUser.id) || null);
        setSettings(db.users.getSettings(authenticatedUser.id) || null);
        
        loadUserData(authenticatedUser.id);
        // Store session
        localStorage.setItem('konab_session_token', JSON.stringify(authenticatedUser));
    } catch (error: any) {
        throw new Error(error.message);
    }
  };

  const register = async (email: string, pass: string, name: string) => {
    try {
        const newUser = await db.users.create(email, pass, name);
        await login(email, pass);
    } catch (error: any) {
        throw new Error(error.message);
    }
  };

  const logout = () => {
    if (user) {
        db.logs.add(user.id, 'LOGOUT', 'Déconnexion utilisateur');
    }
    setUser(null);
    setProfile(null);
    setSettings(null);
    setData({ transactions: [], budgets: [], goals: [] });
    localStorage.removeItem('konab_session_token');
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
      if (!user) return;
      db.users.updateProfile(user.id, updates);
      setProfile(prev => prev ? { ...prev, ...updates } : null);
  };

  const updateUserSettings = (updates: Partial<AppSettings>) => {
      if (!user) return;
      db.users.updateSettings(user.id, updates);
      setSettings(prev => prev ? { ...prev, ...updates } : null);
  };

  // --- DATA ACTIONS ---

  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    if (!user) return;
    const newT = { ...t, id: crypto.randomUUID(), userId: user.id };
    setData(prev => ({ ...prev, transactions: [newT, ...prev.transactions] }));
    db.logs.add(user.id, 'ADD_TRANSACTION', `${t.type} : ${t.amount}`);
  };

  const deleteTransaction = (id: string) => {
    if (!user) return;
    setData(prev => ({ ...prev, transactions: prev.transactions.filter(t => t.id !== id) }));
    db.logs.add(user.id, 'DEL_TRANSACTION', `ID: ${id}`);
  };

  const updateBudget = (newBudget: Budget) => {
    setData(prev => {
      const exists = prev.budgets.find(b => b.category === newBudget.category);
      const updatedBudgets = exists 
        ? prev.budgets.map(b => b.category === newBudget.category ? newBudget : b)
        : [...prev.budgets, newBudget];
      return { ...prev, budgets: updatedBudgets };
    });
    if(user) db.logs.add(user.id, 'UPDATE_BUDGET', `Cat: ${newBudget.category}`);
  };

  const addGoal = (g: Omit<SavingsGoal, 'id'>) => {
    if (!user) return;
    const newGoal = { ...g, id: crypto.randomUUID() };
    setData(prev => ({ ...prev, goals: [...prev.goals, newGoal] }));
    db.logs.add(user.id, 'ADD_GOAL', `Goal: ${g.name}`);
  };

  const updateGoal = (g: SavingsGoal) => {
    setData(prev => ({ ...prev, goals: prev.goals.map(goal => goal.id === g.id ? g : goal) }));
  };

  const deleteGoal = (id: string) => {
    setData(prev => ({ ...prev, goals: prev.goals.filter(g => g.id !== id) }));
  };

  // --- COMPUTED VALUES ---

  const totals = useMemo(() => {
    const income = data.transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expenses = data.transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    return { income, expenses, balance: income - expenses };
  }, [data.transactions]);

  const currency = settings?.currency || 'XOF';

  const setCurrency = (c: string) => {
      updateUserSettings({ currency: c });
  };

  const formatCurrency = (amount: number) => {
    try {
      return new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(amount);
    } catch (e) {
      return `${amount} ${currency}`;
    }
  };

  const exportData = () => {
      if(!user) return;
      const jsonString = db.data.export(user.id);
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `konab_backup_${user.id.substring(0, 8)}_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      db.logs.add(user.id, 'EXPORT_DATA', 'Export manuel des données');
  };

  return (
    <FinanceContext.Provider value={{
      user,
      profile,
      settings,
      login,
      register,
      logout,
      updateUserProfile,
      updateUserSettings,
      transactions: data.transactions,
      addTransaction,
      deleteTransaction,
      budgets: data.budgets,
      updateBudget,
      goals: data.goals,
      addGoal,
      updateGoal,
      deleteGoal,
      balance: totals.balance,
      totalIncome: totals.income,
      totalExpenses: totals.expenses,
      currency,
      setCurrency,
      formatCurrency,
      exportData
    }}>
      {children}
    </FinanceContext.Provider>
  );
};
