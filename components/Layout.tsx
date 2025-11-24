
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Receipt, 
  PieChart, 
  Bot, 
  LogOut, 
  Menu, 
  X,
  Plus,
  Download,
  UserCircle,
  Target,
  ShieldCheck
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import Logo from './Logo';

interface LayoutProps {
  children: React.ReactNode;
  onOpenAddModal: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, onOpenAddModal }) => {
  const { user, profile, logout } = useFinance();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBtn, setShowInstallBtn] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBtn(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    }
    setDeferredPrompt(null);
    setShowInstallBtn(false);
  };

  const isActive = (path: string) => location.pathname === path;

  const NavItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => (
    <Link
      to={to}
      onClick={() => setSidebarOpen(false)}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 border-l-4 ${
        isActive(to) 
          ? 'bg-primary/5 text-primary border-primary font-bold shadow-sm' 
          : 'text-gray-600 hover:bg-gray-50 border-transparent hover:border-accent'
      }`}
    >
      <Icon size={20} className={isActive(to) ? 'text-primary' : 'text-gray-500'} />
      <span>{label}</span>
    </Link>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-100 flex flex-col transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-4 flex items-center justify-between border-b border-gray-50 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 flex">
                <div className="w-1/2 bg-secondary h-full"></div>
                <div className="w-1/2 bg-primary h-full"></div>
            </div>

          <div className="flex items-center justify-center w-full pt-2">
            <div className="w-32 h-32 -my-6">
                <Logo />
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-gray-500 absolute right-4 top-6">
            <X size={24} />
          </button>
        </div>

        <div className="px-6 mb-6 mt-4">
          <button 
            onClick={() => {
              onOpenAddModal();
              setSidebarOpen(false);
            }}
            className="w-full bg-primary hover:bg-green-700 text-white py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-medium transition-colors shadow-lg shadow-primary/25 relative overflow-hidden group"
          >
            <div className="absolute inset-0 w-1/2 bg-white/10 skew-x-12 -translate-x-full group-hover:translate-x-[250%] transition-transform duration-700"></div>
            <Plus size={20} />
            <span>Transaction</span>
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          <NavItem to="/" icon={LayoutDashboard} label="Tableau de bord" />
          <NavItem to="/transactions" icon={Receipt} label="Transactions" />
          <NavItem to="/budget" icon={PieChart} label="Budget" />
          <NavItem to="/goals" icon={Target} label="Objectifs" />
          <NavItem to="/advisor" icon={Bot} label="Assistant IA" />
          
          <div className="mt-4 pt-4 border-t border-gray-100">
             <NavItem to="/profile" icon={UserCircle} label="Mon Profil" />
          </div>

          {user?.role === 'Admin' && (
            <div className="mt-2">
              <p className="px-4 text-xs font-semibold text-gray-400 uppercase mb-2">Admin Zone</p>
              <NavItem to="/admin" icon={ShieldCheck} label="Administration" />
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          
          {showInstallBtn && (
            <button
              onClick={handleInstallClick}
              className="w-full flex items-center gap-2 justify-center mb-4 px-4 py-2 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm"
            >
              <Download size={16} />
              Installer l'app
            </button>
          )}

          <Link to="/profile" className="flex items-center gap-3 px-4 py-3 mb-2 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-white text-sm font-bold relative overflow-hidden">
              {profile?.avatarUrl ? (
                  <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                  profile?.fullName?.charAt(0) || 'U'
              )}
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-accent rounded-full border-2 border-white"></div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate group-hover:text-primary transition-colors">{profile?.fullName || 'Utilisateur'}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </Link>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2 text-secondary hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
          >
            <LogOut size={18} />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="h-16 bg-white/80 backdrop-blur-sm border-b border-gray-100 flex items-center justify-between px-4 md:px-8 z-10 sticky top-0">
          <div className="flex items-center gap-3 md:hidden">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <div className="font-bold text-gray-800 flex items-center gap-2 h-10 w-10">
                <Logo showText={false} />
                <span className="text-lg">Konab</span>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto md:ml-0">
             {showInstallBtn && (
               <button 
                 onClick={handleInstallClick}
                 className="flex items-center gap-2 px-3 py-1.5 bg-primary text-white hover:bg-green-700 transition-colors rounded-lg text-xs font-bold shadow-sm animate-pulse mr-2"
               >
                 <Download size={16} />
                 <span className="hidden sm:inline">Installer l'application</span>
                 <span className="sm:hidden">Installer</span>
               </button>
             )}

             <div className="hidden md:flex items-center gap-2 text-sm text-gray-500">
                <div className="w-2 h-2 rounded-full bg-accent"></div>
                {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
