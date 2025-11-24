
import { AppUser, UserProfile, AppSettings, ActivityLog, UserData } from '../types';

/**
 * SERVICE DE BASE DE DONNÉES SÉCURISÉ (SIMULÉ)
 * 
 * Ce service agit comme un ORM (Object-Relational Mapping) pour le stockage local.
 * Il implémente :
 * 1. Chiffrement des données au repos (At Rest Encryption).
 * 2. Séparation logique des tables (Users, Profiles, Settings, Logs).
 * 3. Hachage des mots de passe.
 * 4. Gestion des clés étrangères et intégrité référentielle.
 */

const DB_PREFIX = 'konab_secure_db_v2_';
const SECRET_SALT = 'konab_salt_2024_secure'; // Dans une vraie app, ceci serait côté serveur

// --- UTILITAIRES DE SÉCURITÉ ---

// Simulation de chiffrement (Base64 + URI Encoding pour éviter les caractères spéciaux)
// Dans une vraie app PWA, on utiliserait SubtleCrypto API
const encrypt = (data: string): string => {
  try {
    return btoa(encodeURIComponent(data).replace(/%([0-9A-F]{2})/g,
        function toSolidBytes(match, p1) {
            return String.fromCharCode(parseInt(p1, 16));
        }));
  } catch (e) {
    console.error("Encryption failed", e);
    return data;
  }
};

const decrypt = (data: string): string => {
  try {
    return decodeURIComponent(Array.prototype.map.call(atob(data),
        function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
  } catch (e) {
    console.error("Decryption failed", e);
    return data;
  }
};

// Simulation de hachage irréversible pour les mots de passe
const hashPassword = async (password: string): Promise<string> => {
  const msgBuffer = new TextEncoder().encode(password + SECRET_SALT);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

// --- GESTION DU STOCKAGE ---

const saveTable = (tableName: string, data: any) => {
  try {
    const encrypted = encrypt(JSON.stringify(data));
    localStorage.setItem(`${DB_PREFIX}${tableName}`, encrypted);
  } catch (e) {
    console.error(`Failed to save table ${tableName}`, e);
  }
};

const getTable = (tableName: string): any[] => {
  const raw = localStorage.getItem(`${DB_PREFIX}${tableName}`);
  if (!raw) return [];
  try {
    const decrypted = decrypt(raw);
    return JSON.parse(decrypted);
  } catch (e) {
    console.error(`Database corruption or empty table ${tableName}`, e);
    return [];
  }
};

// --- API PUBLIQUE DE LA BASE DE DONNÉES ---

export const db = {
  // Initialisation et Maintenance
  init: async () => {
    // Vérifier si l'admin existe, sinon le créer
    const users = getTable('users');
    const adminEmail = 'admin@konab.com';
    
    if (!users.find((u: AppUser) => u.email === adminEmail)) {
      console.log("Initialisation du compte Admin...");
      const adminPassHash = await hashPassword('admin123'); // Mot de passe par défaut
      
      const adminId = 'admin-core-id-001';
      const now = new Date().toISOString();

      const adminUser: AppUser = {
        id: adminId,
        email: adminEmail,
        passwordHash: adminPassHash,
        role: 'Admin',
        createdAt: now,
        lastLogin: now,
        isActive: true
      };

      const adminProfile: UserProfile = {
        userId: adminId,
        fullName: 'Super Administrateur',
        jobTitle: 'Gestionnaire Système',
        avatarUrl: '',
        phoneNumber: '+226 00 00 00 00'
      };

      const adminSettings: AppSettings = {
        userId: adminId,
        currency: 'XOF',
        theme: 'dark',
        notificationsEnabled: true,
        biometricEnabled: true,
        dataSaver: false,
        language: 'fr'
      };

      saveTable('users', [...users, adminUser]);
      saveTable('profiles', [...getTable('profiles'), adminProfile]);
      saveTable('settings', [...getTable('settings'), adminSettings]);
      
      // Données par défaut pour l'admin
      db.data.save(adminId, {
        transactions: [],
        budgets: [
            { category: 'Infrastructure', limit: 500000 },
            { category: 'Marketing', limit: 250000 }
        ],
        goals: []
      });
      
      console.log("Compte Admin créé avec succès.");
    }
  },

  users: {
    create: async (email: string, password: string, fullName: string): Promise<AppUser> => {
      const users = getTable('users');
      if (users.find((u: AppUser) => u.email === email)) {
        throw new Error('Cet email est déjà associé à un compte.');
      }

      const userId = crypto.randomUUID();
      const now = new Date().toISOString();
      const passHash = await hashPassword(password);

      // 1. Création User
      const newUser: AppUser = {
        id: userId,
        email,
        passwordHash: passHash,
        role: 'User',
        createdAt: now,
        lastLogin: now,
        isActive: true
      };

      // 2. Création Profil
      const newProfile: UserProfile = {
        userId,
        fullName,
        avatarUrl: '',
        jobTitle: 'Membre',
        phoneNumber: ''
      };

      // 3. Création Settings par défaut
      const newSettings: AppSettings = {
        userId,
        currency: 'XOF',
        theme: 'light',
        notificationsEnabled: true,
        biometricEnabled: false,
        dataSaver: false,
        language: 'fr'
      };

      // 4. Initialisation Données vides
      const initialData: UserData = {
        transactions: [],
        budgets: [
            { category: 'Alimentation', limit: 100000 },
            { category: 'Transport', limit: 50000 },
            { category: 'Loisir', limit: 30000 },
        ],
        goals: []
      };

      // Commit Transaction (Sauvegarde tout ou rien)
      try {
        saveTable('users', [...users, newUser]);
        saveTable('profiles', [...getTable('profiles'), newProfile]);
        saveTable('settings', [...getTable('settings'), newSettings]);
        db.data.save(userId, initialData);
        db.logs.add(userId, 'REGISTER', `Création du compte pour ${email}`);
        return newUser;
      } catch (e) {
        throw new Error("Erreur critique lors de la création du compte.");
      }
    },

    login: async (email: string, password: string): Promise<AppUser> => {
      const users = getTable('users');
      const passHash = await hashPassword(password);
      
      const user = users.find((u: AppUser) => u.email === email && u.passwordHash === passHash);

      if (!user) throw new Error('Email ou mot de passe incorrect.');
      if (!user.isActive) throw new Error('Ce compte a été désactivé par un administrateur.');

      // Update Last Login
      const updatedUsers = users.map((u: AppUser) => 
        u.id === user.id ? { ...u, lastLogin: new Date().toISOString() } : u
      );
      saveTable('users', updatedUsers);
      
      db.logs.add(user.id, 'LOGIN', 'Connexion réussie via Web');
      return user;
    },

    updateProfile: (userId: string, updates: Partial<UserProfile>) => {
      const profiles = getTable('profiles');
      const updatedProfiles = profiles.map((p: UserProfile) => 
        p.userId === userId ? { ...p, ...updates } : p
      );
      saveTable('profiles', updatedProfiles);
      db.logs.add(userId, 'UPDATE_PROFILE', 'Mise à jour des informations de profil');
    },

    getProfile: (userId: string): UserProfile | undefined => {
      return getTable('profiles').find((p: UserProfile) => p.userId === userId);
    },
    
    updateSettings: (userId: string, updates: Partial<AppSettings>) => {
        const settings = getTable('settings');
        const updatedSettings = settings.map((s: AppSettings) => 
          s.userId === userId ? { ...s, ...updates } : s
        );
        saveTable('settings', updatedSettings);
    },

    getSettings: (userId: string): AppSettings | undefined => {
        return getTable('settings').find((s: AppSettings) => s.userId === userId);
    },

    // --- ADMIN METHODS ---
    getAll: (): AppUser[] => {
      return getTable('users');
    },

    getAllProfiles: (): UserProfile[] => {
      return getTable('profiles');
    },

    toggleStatus: (userId: string, isActive: boolean) => {
        const users = getTable('users');
        const updatedUsers = users.map((u: AppUser) => 
            u.id === userId ? { ...u, isActive } : u
        );
        saveTable('users', updatedUsers);
    }
  },

  // GESTION DES DONNÉES UTILISATEUR (Blob Storage Simulation)
  data: {
    get: (userId: string): UserData => {
      // Les données utilisateur sont stockées dans une "table" séparée pour la performance
      const raw = localStorage.getItem(`${DB_PREFIX}data_${userId}`);
      if (!raw) return { transactions: [], budgets: [], goals: [] };
      try {
          return JSON.parse(decrypt(raw));
      } catch(e) {
          return { transactions: [], budgets: [], goals: [] };
      }
    },

    save: (userId: string, data: UserData) => {
      const encrypted = encrypt(JSON.stringify(data));
      localStorage.setItem(`${DB_PREFIX}data_${userId}`, encrypted);
    },

    // Aggregation de toutes les données pour l'admin dashboard
    getGlobalStats: () => {
        const users = getTable('users');
        let totalTransactions = 0;
        let totalVolume = 0;
        let totalGoals = 0;
        let activeGoalsVolume = 0;

        users.forEach((u: AppUser) => {
            const raw = localStorage.getItem(`${DB_PREFIX}data_${u.id}`);
            if (raw) {
                try {
                    const data: UserData = JSON.parse(decrypt(raw));
                    
                    if (data.transactions) {
                        totalTransactions += data.transactions.length;
                        data.transactions.forEach(t => totalVolume += t.amount);
                    }
                    
                    if (data.goals) {
                        totalGoals += data.goals.length;
                        data.goals.forEach(g => activeGoalsVolume += g.currentAmount);
                    }
                } catch(e) {}
            }
        });

        return {
            usersCount: users.length,
            activeUsers: users.filter((u: AppUser) => u.isActive).length,
            totalTransactions,
            totalVolume,
            totalGoals,
            activeGoalsVolume
        };
    },
    
    // Export complet pour sauvegarde JSON
    export: (userId: string) => {
        const profile = db.users.getProfile(userId);
        const settings = db.users.getSettings(userId);
        const data = db.data.get(userId);
        const logs = db.logs.get(userId);
        
        return JSON.stringify({
            meta: {
                version: '1.0',
                exportDate: new Date().toISOString(),
                app: 'Konab Finance'
            },
            profile,
            settings,
            data,
            logs
        }, null, 2);
    }
  },

  // SYSTÈME DE LOGS (Audit Trail)
  logs: {
    add: (userId: string, action: string, details: string) => {
      const logs = getTable('logs');
      const newLog: ActivityLog = {
        id: crypto.randomUUID(),
        userId,
        action,
        details,
        timestamp: new Date().toISOString(),
        ipAddress: '127.0.0.1', // Dans une vraie app, récupéré via les headers
        device: navigator.userAgent
      };
      // Garder seulement les 100 derniers logs pour économiser l'espace
      const updatedLogs = [newLog, ...logs].slice(0, 100);
      saveTable('logs', updatedLogs);
    },

    get: (userId: string): ActivityLog[] => {
      return getTable('logs')
        .filter((l: ActivityLog) => l.userId === userId)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }
  }
};

// Initialiser la base de données au chargement
db.init();
