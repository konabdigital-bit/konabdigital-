import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Budget } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Edit2, CheckCircle, TrendingUp, TrendingDown, Minus, Star } from 'lucide-react';

const COLORS = ['#009E49', '#EF3340', '#FCD116', '#0ea5e9', '#8b5cf6', '#f97316'];

const BudgetPage: React.FC = () => {
  const { budgets, updateBudget, transactions, formatCurrency } = useFinance();
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [newLimit, setNewLimit] = useState<string>('');

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonth = prevDate.getMonth();
  const prevYear = prevDate.getFullYear();

  // Helper to get expenses for a specific month/year
  const getExpensesForMonth = (month: number, year: number) => {
    return transactions
      .filter(t => {
        const d = new Date(t.date);
        return t.type === 'expense' && d.getMonth() === month && d.getFullYear() === year;
      })
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);
  };

  const currentMonthExpenses = getExpensesForMonth(currentMonth, currentYear);
  const prevMonthExpenses = getExpensesForMonth(prevMonth, prevYear);

  const pieData = Object.keys(currentMonthExpenses).map((cat) => ({
    name: cat,
    value: currentMonthExpenses[cat]
  }));

  const handleEditBudget = (budget: Budget) => {
    setEditingCategory(budget.category);
    setNewLimit(budget.limit.toString());
  };

  const handleSaveBudget = () => {
    if (editingCategory && newLimit) {
      updateBudget({ category: editingCategory, limit: parseFloat(newLimit) });
      setEditingCategory(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-l-4 border-secondary pl-4 py-2 bg-white rounded-r-xl shadow-sm">
        <div>
            <h2 className="text-2xl font-bold text-gray-900">Budget Mensuel</h2>
            <div className="text-sm text-gray-500 mt-1">
            Comparaison: <span className="text-secondary font-medium">{new Date(prevYear, prevMonth).toLocaleString('fr-FR', { month: 'long' })}</span> vs <span className="text-primary font-medium">{new Date(currentYear, currentMonth).toLocaleString('fr-FR', { month: 'long' })}</span>
            </div>
        </div>
        <div className="hidden md:block">
            <Star className="text-accent fill-accent" size={32} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Budget List with Comparison */}
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
             <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary"></span>
                Suivi Comparatif
             </h3>
             <div className="space-y-6">
               {budgets.map(budget => {
                 const currentSpent = currentMonthExpenses[budget.category] || 0;
                 const prevSpent = prevMonthExpenses[budget.category] || 0;
                 
                 // Calculate max value for the bar scale (limit, current, or prev)
                 const maxVal = Math.max(budget.limit, currentSpent, prevSpent) || 1; // avoid division by zero
                 
                 const isOver = currentSpent > budget.limit;
                 
                 let trendIcon = <Minus size={16} className="text-gray-400" />;
                 if (currentSpent > prevSpent) trendIcon = <TrendingUp size={16} className="text-secondary" />;
                 if (currentSpent < prevSpent) trendIcon = <TrendingDown size={16} className="text-primary" />;

                 return (
                   <div key={budget.category} className="bg-gray-50 rounded-xl p-5 border border-gray-100 hover:shadow-md transition-shadow">
                     <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${isOver ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary'}`}>
                                {isOver ? <TrendingUp size={20} /> : <CheckCircle size={20} />}
                            </div>
                            <div>
                                <span className="font-bold text-gray-900 block text-lg">{budget.category}</span>
                                {editingCategory === budget.category ? (
                                    <div className="flex items-center gap-2 mt-1">
                                    <input 
                                        type="number" 
                                        value={newLimit}
                                        onChange={(e) => setNewLimit(e.target.value)}
                                        className="w-24 px-2 py-1 text-sm border rounded focus:ring-2 focus:ring-accent"
                                        autoFocus
                                    />
                                    <button onClick={handleSaveBudget} className="text-xs bg-primary text-white px-3 py-1.5 rounded font-medium">OK</button>
                                    </div>
                                ) : (
                                    <button 
                                        onClick={() => handleEditBudget(budget)}
                                        className="text-xs text-gray-500 hover:text-primary flex items-center gap-1 mt-1 transition-colors"
                                    >
                                        Budget: <span className="font-semibold">{formatCurrency(budget.limit)}</span> <Edit2 size={12} />
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="flex flex-col items-end">
                            <div className="flex items-center gap-1 text-sm font-medium">
                                <span className={currentSpent > prevSpent ? 'text-secondary' : 'text-primary'}>
                                    {formatCurrency(currentSpent)}
                                </span>
                                {trendIcon}
                            </div>
                            <span className="text-xs text-gray-400">Dépensé ce mois</span>
                        </div>
                     </div>

                     {/* Side by Side Comparison Bars */}
                     <div className="grid grid-cols-2 gap-4">
                        {/* Prev Month */}
                        <div className="relative pt-6">
                            <div className="absolute top-0 left-0 text-xs font-semibold text-gray-400">Mois Précédent</div>
                            <div className="absolute top-0 right-0 text-xs text-gray-400">{formatCurrency(prevSpent)}</div>
                            <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-gray-400 rounded-full"
                                    style={{ width: `${Math.min((prevSpent / maxVal) * 100, 100)}%` }}
                                />
                            </div>
                        </div>

                        {/* Current Month */}
                        <div className="relative pt-6">
                            <div className="absolute top-0 left-0 text-xs font-bold text-gray-700">Ce Mois</div>
                            <div className="absolute top-0 right-0 text-xs font-bold text-gray-700">{formatCurrency(currentSpent)}</div>
                            <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full rounded-full transition-all duration-500 ${isOver ? 'bg-secondary' : 'bg-primary'}`}
                                    style={{ width: `${Math.min((currentSpent / maxVal) * 100, 100)}%` }}
                                />
                            </div>
                        </div>
                     </div>
                     
                     {/* Budget Line Marker (Visual Aid) */}
                     <div className="mt-2 flex justify-end">
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider">
                            Budget: {formatCurrency(budget.limit)}
                        </span>
                     </div>
                   </div>
                 );
               })}
             </div>
           </div>
        </div>

        {/* Right Col: Pie Chart & Summary */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b-2 border-accent inline-block pb-1">Répartition</h3>
            {pieData.length > 0 ? (
                <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                    <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    </PieChart>
                </ResponsiveContainer>
                </div>
            ) : (
                <div className="h-[250px] flex items-center justify-center text-gray-400 text-sm">
                    Aucune dépense ce mois-ci
                </div>
            )}
          </div>
          
          <div className="burkina-gradient rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 w-24 h-24 bg-accent opacity-20 rounded-full -mr-10 -mt-10 blur-xl"></div>
             <div className="flex items-start gap-4 relative z-10">
               <div className="p-3 bg-white/20 rounded-xl">
                 <Star size={24} className="text-accent fill-accent" />
               </div>
               <div>
                 <h4 className="font-bold text-lg mb-1">Conseil Konab</h4>
                 <p className="text-white/90 text-sm leading-relaxed">
                   Surveillez les barres rouges ! Si la barre de "Ce mois" dépasse celle du "Mois précédent", il est temps de ralentir.
                 </p>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetPage;