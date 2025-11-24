
import React, { useState, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import { db } from '../services/database';
import { Users, Activity, Shield, Smartphone, Monitor, Search, Circle, Lock, Trash2, UserPlus, X, Save, BarChart3, Database, Ban, CheckCircle } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { AppUser } from '../types';

const AdminPage: React.FC = () => {
  const { user, formatCurrency } = useFinance();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'sessions'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  
  // État des utilisateurs (récupéré depuis la DB)
  interface AdminUserView {
      id: string;
      name: string;
      email: string;
      role: string;
      joined: string;
      status: string;
      isActive: boolean;
  }
  
  const [usersList, setUsersList] = useState<AdminUserView[]>([]);
  const [stats, setStats] = useState({
      usersCount: 0,
      activeUsers: 0,
      totalTransactions: 0,
      totalVolume: 0,
      totalGoals: 0,
      activeGoalsVolume: 0
  });
  
  // État pour la modale d'ajout
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'User' });

  // Simulation de sessions dynamiques
  const [sessions, setSessions] = useState([
    { id: 'sess_1', user: 'Admin User', device: 'Desktop (Chrome)', ip: '192.168.1.1', location: 'Ouagadougou, BF', lastActive: 'À l\'instant' },
    { id: 'sess_3', user: 'Visiteur', device: 'Mobile (iPhone)', ip: '41.202.x.x', location: 'Bobo-Dioulasso, BF', lastActive: '2 min' },
  ]);

  // Sécurité simple : Redirection si ce n'est pas l'admin
  if (user?.email !== 'admin@konab.com') {
    return <Navigate to="/" />;
  }

  // Chargement des données réelles
  useEffect(() => {
      loadData();
  }, [activeTab]); // Recharger quand on change d'onglet

  const loadData = () => {
      try {
          // Charger les users
          const allUsers = db.users.getAll();
          const allProfiles = db.users.getAllProfiles();
          
          const formattedUsers = allUsers.map(u => {
              const profile = allProfiles.find(p => p.userId === u.id);
              return {
                  id: u.id,
                  name: profile ? profile.fullName : 'Inconnu',
                  email: u.email,
                  role: u.role,
                  joined: u.createdAt,
                  status: u.isActive ? 'Actif' : 'Banni',
                  isActive: u.isActive
              };
          });
          setUsersList(formattedUsers);

          // Charger les stats globales
          const globalStats = db.data.getGlobalStats();
          setStats(globalStats);

      } catch (e) {
          console.error("Erreur chargement données admin", e);
      }
  };

  // Effet pour simuler l'activité temps réel
  useEffect(() => {
    const interval = setInterval(() => {
      setSessions(prev => prev.map(s => ({
        ...s,
        lastActive: Math.random() > 0.7 ? 'À l\'instant' : `${Math.floor(Math.random() * 10) + 1} min`
      })));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleStatus = (userId: string, currentStatus: boolean) => {
    if (userId === user?.id) {
        alert("Impossible de désactiver votre propre compte administrateur.");
        return;
    }
    
    const action = currentStatus ? "bannir" : "réactiver";
    if (window.confirm(`Êtes-vous sûr de vouloir ${action} cet utilisateur ?`)) {
        db.users.toggleStatus(userId, !currentStatus);
        loadData(); // Recharger la vue
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.name || !newUser.email || !newUser.password) return;

    try {
        await db.users.create(newUser.email, newUser.password, newUser.name);
        loadData();
        setIsAddModalOpen(false);
        setNewUser({ name: '', email: '', password: '', role: 'User' });
        alert("Utilisateur créé avec succès !");
    } catch (error: any) {
        alert(error.message);
    }
  };

  const filteredUsers = usersList.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Shield className="text-primary" />
            Administration Système
          </h2>
          <p className="text-gray-500 text-sm mt-1">Plateforme de gestion Konab Finance.</p>
        </div>
        <div className="flex gap-2 items-center">
            {activeTab === 'users' && (
                <button 
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 bg-primary hover:bg-green-700 text-white px-4 py-2 rounded-xl shadow-lg shadow-primary/25 transition-all font-medium"
                >
                    <UserPlus size={18} />
                    Ajouter
                </button>
            )}
            <div className="flex gap-2 bg-white p-1 rounded-xl border border-gray-200">
            <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'dashboard' ? 'bg-primary text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
                Vue d'ensemble
            </button>
            <button
                onClick={() => setActiveTab('users')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'users' ? 'bg-primary text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
                Utilisateurs
            </button>
            <button
                onClick={() => setActiveTab('sessions')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'sessions' ? 'bg-primary text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
                Sessions
            </button>
            </div>
        </div>
      </div>

      {activeTab === 'dashboard' && (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-[fadeIn_0.3s_ease-out]">
            {/* KPI Cards */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 bg-primary/5 rounded-bl-2xl text-primary transition-transform group-hover:scale-110">
                    <Database size={24} />
                </div>
                <p className="text-sm font-medium text-gray-500 mb-1">Volume Total géré</p>
                <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalVolume)}</h3>
                <div className="mt-2 text-xs text-green-600 bg-green-50 inline-block px-2 py-1 rounded-md">
                    +100% (Démo)
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 bg-blue-50 rounded-bl-2xl text-blue-600 transition-transform group-hover:scale-110">
                    <Users size={24} />
                </div>
                <p className="text-sm font-medium text-gray-500 mb-1">Utilisateurs</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.usersCount}</h3>
                <div className="mt-2 text-xs text-gray-500">
                    Dont {stats.activeUsers} actifs
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 bg-purple-50 rounded-bl-2xl text-purple-600 transition-transform group-hover:scale-110">
                    <Activity size={24} />
                </div>
                <p className="text-sm font-medium text-gray-500 mb-1">Transactions</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.totalTransactions}</h3>
                <p className="mt-2 text-xs text-gray-500">Enregistrées en base</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 bg-yellow-50 rounded-bl-2xl text-yellow-600 transition-transform group-hover:scale-110">
                    <Lock size={24} />
                </div>
                <p className="text-sm font-medium text-gray-500 mb-1">Épargne Globale</p>
                <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(stats.activeGoalsVolume)}</h3>
                <p className="mt-2 text-xs text-gray-500">{stats.totalGoals} objectifs créés</p>
            </div>

            {/* Simple Graphic Representation */}
            <div className="col-span-1 md:col-span-2 bg-slate-900 rounded-2xl p-6 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl"></div>
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <BarChart3 size={20} className="text-primary" />
                    État du Système
                </h3>
                <div className="space-y-4 relative z-10">
                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-400">Charge Base de Données</span>
                            <span className="text-primary font-bold">Excellent</span>
                        </div>
                        <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                            <div className="h-full bg-primary w-[15%]"></div>
                        </div>
                    </div>
                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-400">Taux d'activité</span>
                            <span className="text-blue-400 font-bold">Normal</span>
                        </div>
                        <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 w-[45%]"></div>
                        </div>
                    </div>
                </div>
                <div className="mt-6 p-3 bg-slate-800 rounded-xl border border-slate-700">
                    <p className="text-xs text-slate-400">Dernière sauvegarde système: <span className="text-white">Aujourd'hui à {new Date().getHours()}:00</span></p>
                </div>
            </div>
         </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-[fadeIn_0.3s_ease-out]">
          <div className="p-4 border-b border-gray-100 flex items-center gap-3">
            <Search className="text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Rechercher par nom ou email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 outline-none text-sm text-gray-700"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-semibold">
                <tr>
                  <th className="px-6 py-4">Utilisateur</th>
                  <th className="px-6 py-4">Rôle</th>
                  <th className="px-6 py-4">Date d'inscription</th>
                  <th className="px-6 py-4">Statut</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredUsers.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{u.name}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        u.role === 'Admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{new Date(u.joined).toLocaleDateString('fr-FR')}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                         <div className={`w-2 h-2 rounded-full ${u.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                         <span className={`text-sm capitalize ${u.isActive ? 'text-green-700' : 'text-red-700 font-bold'}`}>{u.status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {u.role !== 'Admin' && (
                            <button 
                                onClick={() => handleToggleStatus(u.id, u.isActive)}
                                className={`font-medium text-sm p-1.5 rounded-lg transition-colors ${
                                    u.isActive 
                                    ? 'text-red-400 hover:text-red-600 hover:bg-red-50' 
                                    : 'text-green-400 hover:text-green-600 hover:bg-green-50'
                                }`}
                                title={u.isActive ? "Bannir" : "Réactiver"}
                            >
                                {u.isActive ? <Ban size={18} /> : <CheckCircle size={18} />}
                            </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                    <tr>
                        <td colSpan={5} className="px-6 py-8 text-center text-gray-400">Aucun utilisateur trouvé</td>
                    </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'sessions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-[fadeIn_0.3s_ease-out]">
          {sessions.map(session => (
            <div key={session.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                {session.device.includes('Mobile') ? <Smartphone size={64} /> : <Monitor size={64} />}
              </div>
              
              <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                      {session.device.includes('Mobile') ? <Smartphone size={20} /> : <Monitor size={20} />}
                   </div>
                   <div>
                      <h4 className="font-bold text-gray-900 text-sm">{session.user}</h4>
                      <p className="text-xs text-gray-500">{session.device}</p>
                   </div>
                </div>
                <div className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider">
                  <Circle size={6} fill="currentColor" />
                  Live
                </div>
              </div>

              <div className="space-y-2 relative z-10 border-t border-gray-50 pt-3">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Adresse IP</span>
                  <span className="font-mono text-gray-700">{session.ip}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Localisation</span>
                  <span className="text-gray-700">{session.location}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Dernière activité</span>
                  <span className="text-primary font-medium">{session.lastActive}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Ajout Utilisateur */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-[fadeIn_0.2s_ease-out]">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <UserPlus size={20} className="text-primary" />
                Nouvel Utilisateur
              </h3>
              <button 
                onClick={() => setIsAddModalOpen(false)} 
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
                <input 
                    type="text" 
                    required
                    value={newUser.name}
                    onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    placeholder="Ex: Jean Dupont"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adresse Email</label>
                <input 
                    type="email" 
                    required
                    value={newUser.email}
                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    placeholder="nom@exemple.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe temporaire</label>
                <input 
                    type="password" 
                    required
                    value={newUser.password}
                    onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    placeholder="******"
                />
              </div>

              <div className="pt-2">
                <button 
                    type="submit" 
                    className="w-full bg-primary hover:bg-green-700 text-white py-3 rounded-xl font-medium shadow-lg shadow-primary/25 flex items-center justify-center gap-2 transition-colors"
                >
                    <Save size={18} />
                    Créer l'utilisateur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
