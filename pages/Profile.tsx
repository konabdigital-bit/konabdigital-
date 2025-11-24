
import React, { useState, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import { User, Mail, Phone, Briefcase, Save, Shield, Activity, Download, Trash2, Bell, Moon, Globe, Lock } from 'lucide-react';
import { db } from '../services/database';
import { ActivityLog } from '../types';

const ProfilePage: React.FC = () => {
  const { user, profile, settings, updateUserProfile, updateUserSettings, exportData, logout } = useFinance();
  
  const [activeTab, setActiveTab] = useState<'info' | 'security' | 'preferences' | 'data'>('info');
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [phone, setPhone] = useState(profile?.phoneNumber || '');
  const [job, setJob] = useState(profile?.jobTitle || '');
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  // Recharger les données locales lors de l'ouverture
  useEffect(() => {
    if (user) {
        // S'assurer que les états locaux sont synchronisés avec le contexte
        setFullName(profile?.fullName || '');
        setPhone(profile?.phoneNumber || '');
        setJob(profile?.jobTitle || '');
        // Charger les logs
        setLogs(db.logs.get(user.id));
    }
  }, [user, profile]);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      fullName,
      phoneNumber: phone,
      jobTitle: job
    });
    alert('Profil mis à jour avec succès !');
  };

  const handleDeleteAccount = () => {
      if (user?.role === 'Admin') {
          alert("Le compte administrateur principal ne peut pas être supprimé.");
          return;
      }
      
      if (window.confirm("ATTENTION: Cette action est irréversible. Toutes vos données seront supprimées localement. Êtes-vous sûr ?")) {
          // Dans une vraie app, on appellerait une API de suppression db.users.delete(user.id)
          logout();
          alert("Compte supprimé (simulation).");
      }
  };

  if (!user || !profile || !settings) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Profil */}
        <div className="w-full md:w-64 space-y-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
            <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center text-gray-400 text-4xl font-bold mb-4 relative overflow-hidden border-4 border-white shadow-sm">
              {profile.avatarUrl ? <img src={profile.avatarUrl} className="w-full h-full object-cover" /> : profile.fullName.charAt(0)}
            </div>
            <h2 className="text-xl font-bold text-gray-900">{profile.fullName}</h2>
            <p className="text-sm text-gray-500">{profile.jobTitle || 'Membre Konab'}</p>
            <div className="mt-2 flex justify-center">
                <span className={`px-2 py-1 text-xs font-bold uppercase tracking-wider rounded-md ${user.role === 'Admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                    {user.role}
                </span>
            </div>
            <p className="text-xs text-gray-400 mt-2">Membre depuis {new Date(user.createdAt).getFullYear()}</p>
          </div>

          <nav className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <button onClick={() => setActiveTab('info')} className={`w-full text-left px-4 py-3 text-sm font-medium flex items-center gap-3 ${activeTab === 'info' ? 'bg-primary/5 text-primary border-l-4 border-primary' : 'text-gray-600 hover:bg-gray-50'}`}>
              <User size={18} /> Informations
            </button>
            <button onClick={() => setActiveTab('preferences')} className={`w-full text-left px-4 py-3 text-sm font-medium flex items-center gap-3 ${activeTab === 'preferences' ? 'bg-primary/5 text-primary border-l-4 border-primary' : 'text-gray-600 hover:bg-gray-50'}`}>
              <Globe size={18} /> Préférences
            </button>
            <button onClick={() => setActiveTab('security')} className={`w-full text-left px-4 py-3 text-sm font-medium flex items-center gap-3 ${activeTab === 'security' ? 'bg-primary/5 text-primary border-l-4 border-primary' : 'text-gray-600 hover:bg-gray-50'}`}>
              <Shield size={18} /> Sécurité & Logs
            </button>
            <button onClick={() => setActiveTab('data')} className={`w-full text-left px-4 py-3 text-sm font-medium flex items-center gap-3 ${activeTab === 'data' ? 'bg-primary/5 text-primary border-l-4 border-primary' : 'text-gray-600 hover:bg-gray-50'}`}>
              <Activity size={18} /> Données
            </button>
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white p-8 rounded-2xl shadow-sm border border-gray-100 min-h-[500px]">
          
          {activeTab === 'info' && (
            <form onSubmit={handleUpdateProfile} className="space-y-6 animate-[fadeIn_0.2s_ease-out]">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <User className="text-primary" size={20} />
                  Informations Personnelles
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input 
                      type="text" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-shadow" 
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email (Non modifiable)</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input 
                      type="email" 
                      value={user.email}
                      disabled
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input 
                      type="tel" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-shadow" 
                      placeholder="+226 ..."
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Profession</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input 
                      type="text" 
                      value={job}
                      onChange={(e) => setJob(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-shadow" 
                      placeholder="Développeur, Commerçant..."
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <button type="submit" className="flex items-center gap-2 bg-primary hover:bg-green-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-primary/25">
                  <Save size={18} />
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          )}

          {activeTab === 'preferences' && (
              <div className="space-y-6 animate-[fadeIn_0.2s_ease-out]">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Globe className="text-primary" size={20} />
                      Préférences de l'application
                  </h3>
                  
                  <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                          <div className="flex items-center gap-3">
                              <div className="p-2 bg-white rounded-lg border border-gray-200 text-gray-600"><Bell size={20} /></div>
                              <div>
                                  <p className="font-medium text-gray-900">Notifications</p>
                                  <p className="text-xs text-gray-500">Recevoir des alertes budget et objectifs</p>
                              </div>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" checked={settings.notificationsEnabled} onChange={e => updateUserSettings({ notificationsEnabled: e.target.checked })} className="sr-only peer" />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                          </label>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                          <div className="flex items-center gap-3">
                              <div className="p-2 bg-white rounded-lg border border-gray-200 text-gray-600"><Moon size={20} /></div>
                              <div>
                                  <p className="font-medium text-gray-900">Thème</p>
                                  <p className="text-xs text-gray-500">Apparence de l'interface</p>
                              </div>
                          </div>
                          <select 
                            value={settings.theme}
                            onChange={e => updateUserSettings({ theme: e.target.value as any })}
                            className="bg-white border border-gray-200 text-sm rounded-lg p-2 outline-none focus:ring-2 focus:ring-primary/20"
                          >
                              <option value="light">Clair</option>
                              <option value="dark">Sombre</option>
                              <option value="system">Système</option>
                          </select>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                          <div className="flex items-center gap-3">
                              <div className="p-2 bg-white rounded-lg border border-gray-200 text-gray-600 font-bold text-xs">XOF</div>
                              <div>
                                  <p className="font-medium text-gray-900">Devise principale</p>
                                  <p className="text-xs text-gray-500">Monnaie utilisée pour les calculs</p>
                              </div>
                          </div>
                          <select 
                            value={settings.currency}
                            onChange={e => updateUserSettings({ currency: e.target.value })}
                            className="bg-white border border-gray-200 text-sm rounded-lg p-2 outline-none focus:ring-2 focus:ring-primary/20"
                          >
                              <option value="XOF">FCFA (XOF)</option>
                              <option value="EUR">Euro (€)</option>
                              <option value="USD">Dollar ($)</option>
                          </select>
                      </div>
                  </div>
              </div>
          )}

          {activeTab === 'security' && (
             <div className="space-y-6 animate-[fadeIn_0.2s_ease-out]">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Shield className="text-primary" size={20} />
                    Sécurité & Audit
                </h3>
                
                <div className="p-5 border border-yellow-200 bg-yellow-50/50 rounded-xl flex gap-4 items-start">
                    <div className="p-2 bg-yellow-100 rounded-lg text-yellow-700 shrink-0">
                        <Lock size={24} />
                    </div>
                    <div>
                        <h4 className="font-bold text-yellow-800">Sécurité du mot de passe</h4>
                        <p className="text-sm text-yellow-700 mb-3 leading-relaxed">
                            Votre mot de passe est haché de manière sécurisée (simulation SHA-256) et n'est jamais stocké en clair. 
                            Vos données financières sont chiffrées avant d'être enregistrées dans le navigateur.
                        </p>
                        <button 
                            className="text-xs bg-white border border-yellow-200 px-4 py-2 rounded-lg font-medium text-yellow-800 hover:bg-yellow-100 transition-colors shadow-sm"
                            onClick={() => alert("Fonctionnalité de changement de mot de passe à venir.")}
                        >
                            Changer le mot de passe
                        </button>
                    </div>
                </div>

                <div className="mt-8">
                    <div className="flex items-center justify-between mb-4">
                        <h4 className="font-bold text-gray-900 flex items-center gap-2">
                            <Activity size={18} className="text-gray-500" />
                            Journal d'activité (Logs)
                        </h4>
                        <span className="text-xs text-gray-400">{logs.length} entrées</span>
                    </div>
                    <div className="bg-slate-900 rounded-xl p-4 overflow-hidden h-72 overflow-y-auto font-mono text-xs border border-slate-800 shadow-inner">
                        <div className="space-y-1.5">
                            {logs.map((log, index) => (
                                <div key={log.id} className="flex gap-2 items-start border-b border-slate-800/50 pb-1.5 last:border-0 last:pb-0 hover:bg-slate-800/50 px-1 rounded transition-colors">
                                    <span className="text-slate-500 shrink-0 w-36">{new Date(log.timestamp).toLocaleString('fr-FR')}</span>
                                    <span className="text-cyan-400 font-bold shrink-0 w-24">{log.action}</span>
                                    <span className="text-slate-300 break-all">{log.details}</span>
                                </div>
                            ))}
                            {logs.length === 0 && <p className="text-slate-600 italic text-center py-10">Aucune activité enregistrée pour le moment.</p>}
                        </div>
                    </div>
                    <p className="text-xs text-gray-400 mt-2 text-right">Seules les 100 dernières actions sont conservées localement.</p>
                </div>
             </div>
          )}

          {activeTab === 'data' && (
            <div className="space-y-6 animate-[fadeIn_0.2s_ease-out]">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Activity className="text-primary" size={20} />
                    Gestion des Données
                </h3>
                
                <div className="grid grid-cols-1 gap-4">
                    <div className="p-5 border border-gray-200 rounded-xl hover:border-primary/50 transition-all hover:shadow-md bg-white group">
                        <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-110 transition-transform">
                                    <Download size={24} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-900">Exporter mes données</h4>
                                    <p className="text-sm text-gray-500">Télécharger une copie de sauvegarde complète (JSON).</p>
                                </div>
                            </div>
                        </div>
                        <div className="mt-4 pl-[60px]">
                            <button onClick={exportData} className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-gray-200">
                                Télécharger la sauvegarde
                            </button>
                        </div>
                    </div>

                    <div className="p-5 border border-red-100 bg-red-50/50 rounded-xl group hover:bg-red-50 transition-colors">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="p-3 bg-white text-red-600 rounded-xl border border-red-100 shadow-sm">
                                <Trash2 size={24} />
                            </div>
                            <div>
                                <h4 className="font-bold text-red-800">Zone de danger</h4>
                                <p className="text-sm text-red-600">Supprimer définitivement votre compte et vos données locales.</p>
                            </div>
                        </div>
                        <div className="mt-4 pl-[60px]">
                            <button onClick={handleDeleteAccount} className="px-4 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-600 hover:text-white text-sm font-medium rounded-lg transition-all shadow-sm">
                                Supprimer mon compte
                            </button>
                        </div>
                    </div>
                </div>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
