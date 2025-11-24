import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Target, Plus, Calendar, Trophy, Trash2, Edit2, Wallet, X } from 'lucide-react';
import { SavingsGoal } from '../types';

const GoalsPage: React.FC = () => {
  const { goals, addGoal, updateGoal, deleteGoal, formatCurrency } = useFinance();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [addFundsGoal, setAddFundsGoal] = useState<SavingsGoal | null>(null);
  const [fundAmount, setFundAmount] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [deadline, setDeadline] = useState('');
  const [color, setColor] = useState('#009E49');

  const openModal = (goal?: SavingsGoal) => {
    if (goal) {
      setEditingGoal(goal);
      setName(goal.name);
      setTargetAmount(goal.targetAmount.toString());
      setCurrentAmount(goal.currentAmount.toString());
      setDeadline(goal.deadline || '');
      setColor(goal.color);
    } else {
      setEditingGoal(null);
      setName('');
      setTargetAmount('');
      setCurrentAmount('0');
      setDeadline('');
      setColor('#009E49');
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingGoal(null);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !targetAmount) return;

    const goalData = {
      name,
      targetAmount: parseFloat(targetAmount),
      currentAmount: parseFloat(currentAmount),
      deadline: deadline || undefined,
      color
    };

    if (editingGoal) {
      updateGoal({ ...goalData, id: editingGoal.id });
    } else {
      addGoal(goalData);
    }
    closeModal();
  };

  const handleAddFunds = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addFundsGoal || !fundAmount) return;

    const added = parseFloat(fundAmount);
    updateGoal({
      ...addFundsGoal,
      currentAmount: addFundsGoal.currentAmount + added
    });
    setAddFundsGoal(null);
    setFundAmount('');
  };

  const calculateProgress = (current: number, target: number) => {
    return Math.min(Math.round((current / target) * 100), 100);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Target className="text-primary" />
            Objectifs d'Épargne
          </h2>
          <p className="text-gray-500 text-sm mt-1">Visualisez et atteignez vos rêves financiers.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-green-700 text-white px-4 py-2 rounded-xl transition-colors font-medium shadow-lg shadow-primary/25"
        >
          <Plus size={20} />
          Nouvel Objectif
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map(goal => {
          const progress = calculateProgress(goal.currentAmount, goal.targetAmount);
          const isCompleted = progress >= 100;

          return (
            <div key={goal.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col relative overflow-hidden group hover:shadow-md transition-all">
              {isCompleted && (
                <div className="absolute top-0 right-0 p-2 bg-yellow-100 rounded-bl-xl text-yellow-600">
                  <Trophy size={20} />
                </div>
              )}
              
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: goal.color }}>
                    {goal.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{goal.name}</h3>
                    {goal.deadline && (
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Calendar size={12} />
                        {new Date(goal.deadline).toLocaleDateString('fr-FR')}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openModal(goal)} className="p-1.5 text-gray-400 hover:text-blue-500 rounded-lg hover:bg-blue-50">
                        <Edit2 size={16} />
                    </button>
                    <button onClick={() => deleteGoal(goal.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50">
                        <Trash2 size={16} />
                    </button>
                </div>
              </div>

              <div className="mb-4 space-y-2">
                <div className="flex justify-between items-end">
                    <span className="text-2xl font-bold text-gray-900">{formatCurrency(goal.currentAmount)}</span>
                    <span className="text-sm text-gray-500 mb-1">sur {formatCurrency(goal.targetAmount)}</span>
                </div>
                
                <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                    <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out relative"
                        style={{ width: `${progress}%`, backgroundColor: goal.color }}
                    >
                        <div className="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]"></div>
                    </div>
                </div>
                <div className="flex justify-between text-xs font-medium">
                    <span style={{ color: goal.color }}>{progress}% complété</span>
                    <span className="text-gray-400">Reste: {formatCurrency(Math.max(0, goal.targetAmount - goal.currentAmount))}</span>
                </div>
              </div>

              <button 
                onClick={() => setAddFundsGoal(goal)}
                className="mt-auto w-full py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg font-medium text-sm flex items-center justify-center gap-2 border border-gray-200 transition-colors"
              >
                <Wallet size={16} />
                Verser des fonds
              </button>
            </div>
          );
        })}

        {goals.length === 0 && (
            <div className="col-span-full py-12 flex flex-col items-center justify-center text-center text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
                <Target size={48} className="mb-4 opacity-50" />
                <p className="text-lg font-medium">Aucun objectif défini</p>
                <p className="text-sm">Commencez à épargner pour vos rêves dès aujourd'hui.</p>
                <button onClick={() => openModal()} className="mt-4 text-primary hover:underline">Créer mon premier objectif</button>
            </div>
        )}
      </div>

      {/* Modal Add/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-[fadeIn_0.2s_ease-out] overflow-hidden">
             <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <h3 className="text-lg font-bold text-gray-900">{editingGoal ? 'Modifier l\'objectif' : 'Nouvel Objectif'}</h3>
                <button onClick={closeModal} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
             </div>
             <form onSubmit={handleSaveGoal} className="p-6 space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nom de l'objectif</label>
                    <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" placeholder="Ex: Maison, Voiture..." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Cible</label>
                        <input type="number" required value={targetAmount} onChange={e => setTargetAmount(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" placeholder="5000" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Actuel</label>
                        <input type="number" required value={currentAmount} onChange={e => setCurrentAmount(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" placeholder="0" />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date limite (Optionnel)</label>
                    <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Couleur</label>
                    <div className="flex gap-2">
                        {['#009E49', '#EF3340', '#FCD116', '#3b82f6', '#8b5cf6', '#f97316'].map(c => (
                            <button
                                key={c}
                                type="button"
                                onClick={() => setColor(c)}
                                className={`w-8 h-8 rounded-full border-2 ${color === c ? 'border-gray-900 scale-110' : 'border-transparent'}`}
                                style={{ backgroundColor: c }}
                            />
                        ))}
                    </div>
                </div>
                <button type="submit" className="w-full bg-primary hover:bg-green-700 text-white py-3 rounded-xl font-medium mt-2 shadow-lg shadow-primary/25">Enregistrer</button>
             </form>
          </div>
        </div>
      )}

      {/* Add Funds Modal */}
      {addFundsGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl animate-[fadeIn_0.2s_ease-out]">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="font-bold text-gray-900">Ajouter à: {addFundsGoal.name}</h3>
                    <button onClick={() => setAddFundsGoal(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
                </div>
                <form onSubmit={handleAddFunds} className="p-6">
                    <p className="text-sm text-gray-500 mb-4">Combien souhaitez-vous ajouter à cette cagnotte aujourd'hui ?</p>
                    <input 
                        type="number" 
                        autoFocus
                        required
                        value={fundAmount}
                        onChange={e => setFundAmount(e.target.value)}
                        className="w-full px-4 py-3 text-xl font-bold text-center rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none mb-4"
                        placeholder="0"
                    />
                    <button type="submit" className="w-full bg-primary hover:bg-green-700 text-white py-3 rounded-xl font-medium shadow-lg shadow-primary/25">
                        Confirmer le versement
                    </button>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default GoalsPage;