import React, { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import { ArrowUpRight, ArrowDownRight, DollarSign, TrendingUp } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell 
} from 'recharts';
import { DailyBalance } from '../types';
import KonabDigitalAd from '../components/KonabDigitalAd';

const Dashboard: React.FC = () => {
  const { balance, totalIncome, totalExpenses, transactions, formatCurrency } = useFinance();

  // Prepare chart data (Last 7 days balance trend)
  const chartData = useMemo(() => {
    const data: DailyBalance[] = [];
    const today = new Date();
    // Generate last 7 days keys
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(today.getDate() - i);
        data.push({
            date: d.toISOString().split('T')[0],
            balance: 0
        });
    }

    return data.map(day => {
        const dayTrans = transactions.filter(t => t.date === day.date);
        const inc = dayTrans.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
        const exp = dayTrans.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
        return {
            date: new Date(day.date).toLocaleDateString('fr-FR', { weekday: 'short' }),
            income: inc,
            expense: exp
        };
    });
  }, [transactions, balance]);

  const StatCard = ({ title, amount, icon: Icon, type }: { title: string, amount: number, icon: any, type: 'neutral' | 'success' | 'danger' }) => {
    const colors = {
      neutral: 'bg-blue-50 text-blue-600',
      success: 'bg-green-50 text-green-600',
      danger: 'bg-red-50 text-red-600'
    };
    const textColors = {
      neutral: 'text-gray-900',
      success: 'text-green-600',
      danger: 'text-red-600'
    };

    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <h3 className={`text-2xl font-bold ${textColors[type]}`}>
            {formatCurrency(amount)}
          </h3>
        </div>
        <div className={`p-3 rounded-xl ${colors[type]}`}>
          <Icon size={24} />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Solde Actuel" amount={balance} icon={DollarSign} type="neutral" />
        <StatCard title="Revenus (Global)" amount={totalIncome} icon={ArrowUpRight} type="success" />
        <StatCard title="Dépenses (Global)" amount={totalExpenses} icon={ArrowDownRight} type="danger" />
      </div>

      {/* Espace Publicitaire Konab Digital */}
      <div className="animate-[fadeIn_0.5s_ease-out]">
        <KonabDigitalAd variant="banner" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <TrendingUp size={20} className="text-gray-400" />
            Activité des 7 derniers jours
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Bar dataKey="income" name="Revenus" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Dépenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Récent</h3>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 max-h-[300px]">
            {transactions.slice(0, 5).map(t => (
              <div key={t.id} className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    t.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                  }`}>
                    {t.type === 'income' ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{t.category}</p>
                    <p className="text-xs text-gray-500">{new Date(t.date).toLocaleDateString('fr-FR')}</p>
                  </div>
                </div>
                <span className={`font-semibold text-sm ${
                  t.type === 'income' ? 'text-green-600' : 'text-gray-900'
                }`}>
                  {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                </span>
              </div>
            ))}
            {transactions.length === 0 && (
              <p className="text-center text-gray-400 text-sm py-4">Aucune transaction récente</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;