
import React, { useState, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import { UserPlus, LogIn, Download, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo';
import KonabDigitalAd from '../components/KonabDigitalAd';

const Login: React.FC = () => {
  const { login, register } = useFinance();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // PWA Install state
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
      setDeferredPrompt(null);
      setShowInstallBtn(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        if (!name) throw new Error("Le nom est obligatoire");
        await register(email, password, name);
      }
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
      setIsLogin(!isLogin);
      setName('');
      setEmail('');
      setPassword('');
      setError('');
  };

  const fillAdminCreds = () => {
      setEmail('admin@konab.com');
      setPassword('admin123');
      setIsLogin(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 relative overflow-x-hidden">
      {/* Abstract Background Shapes */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-secondary/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>

      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 transition-all duration-300 relative z-10 border-t-4 border-primary mb-8">
        <div className="flex flex-col items-center mb-6">
          <div className="w-40 h-40 flex items-center justify-center mb-2">
            <Logo />
          </div>
          
          {showInstallBtn && (
            <button
                onClick={handleInstallClick}
                className="w-full mb-6 bg-gray-900 text-white py-3 rounded-xl font-bold shadow-lg shadow-gray-200 flex items-center justify-center gap-2 transform hover:scale-[1.02] transition-all"
            >
                <Download size={20} />
                Télécharger l'application
            </button>
          )}

          <h2 className="text-lg font-medium text-secondary -mt-2">
             {isLogin ? 'Bon retour parmi nous' : 'Créer un nouveau compte'}
          </h2>
          <p className="text-gray-500 text-center mt-2 text-sm max-w-xs">
              {isLogin ? 'Gérez votre budget en toute simplicité.' : 'Rejoignez-nous pour une meilleure gestion financière.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div className="animate-[fadeIn_0.3s_ease-out]">
                <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                <input
                type="text"
                required={!isLogin}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                placeholder="Votre prénom"
                />
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
              placeholder="nom@exemple.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full text-white py-3 rounded-xl font-bold transition-all transform hover:scale-[1.02] shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                isLogin 
                ? 'bg-primary hover:bg-green-700 shadow-primary/25' 
                : 'bg-secondary hover:bg-red-700 shadow-secondary/25'
            }`}
          >
            {loading ? 'Traitement...' : (isLogin ? (
                <>
                    <LogIn size={20} />
                    Se connecter
                </>
            ) : (
                <>
                    <UserPlus size={20} />
                    S'inscrire
                </>
            ))}
          </button>
        </form>

        <div className="mt-6 flex justify-center">
            <button 
                type="button"
                onClick={fillAdminCreds}
                className="text-xs text-gray-500 hover:text-primary flex items-center gap-1 transition-colors px-3 py-1.5 rounded-full hover:bg-gray-100 font-medium"
            >
                <ShieldCheck size={14} />
                Accès Administrateur
            </button>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-600 mb-3">
                {isLogin ? "Nouveau sur Konab Finance ?" : "Vous avez déjà un compte ?"}
            </p>
            <button 
                onClick={toggleMode}
                className={`font-bold hover:underline text-sm py-2 px-4 rounded-lg transition-colors ${
                    isLogin ? 'text-secondary hover:bg-red-50' : 'text-primary hover:bg-green-50'
                }`}
            >
                {isLogin ? "Créer un compte maintenant" : "Se connecter à mon compte"}
            </button>
        </div>
      </div>
      
      <div className="w-full max-w-md z-10">
        <KonabDigitalAd variant="card" />
      </div>
    </div>
  );
};

export default Login;
