import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Bell, Shield, Moon, Mail, User, ChevronRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function SettingsTab() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Paramètres</h1>
        <p className="text-gray-400">Gérez votre compte et vos préférences</p>
      </div>

      <div className="bg-gray-very-dark rounded-2xl p-6 border border-gray-800">
        <div className="flex items-center gap-4 mb-4">
          <div className="bg-gold/20 p-4 rounded-full">
            <User className="w-8 h-8 text-gold" />
          </div>
          <div>
            <p className="text-white font-semibold text-lg">{user?.email?.split('@')[0] || 'Utilisateur'}</p>
            <p className="text-gray-400 text-sm">{user?.email}</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white">Préférences</h2>

        <div className="bg-gray-very-dark rounded-xl border border-gray-800 overflow-hidden">
          <button className="w-full flex items-center justify-between p-4 hover:bg-gray-800/50 transition-colors">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-gold" />
              <span className="text-white">Email</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm">{user?.email}</span>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </div>
          </button>

          <div className="border-t border-gray-800" />

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-gold" />
              <span className="text-white">Notifications</span>
            </div>
            <button
              onClick={() => setNotifications(!notifications)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                notifications ? 'bg-gold' : 'bg-gray-700'
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  notifications ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>

          <div className="border-t border-gray-800" />

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Moon className="w-5 h-5 text-gold" />
              <span className="text-white">Mode sombre</span>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                darkMode ? 'bg-gold' : 'bg-gray-700'
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  darkMode ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white">Sécurité</h2>

        <div className="bg-gray-very-dark rounded-xl border border-gray-800 overflow-hidden">
          <button className="w-full flex items-center justify-between p-4 hover:bg-gray-800/50 transition-colors">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-gold" />
              <span className="text-white">Changer le mot de passe</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white">À propos</h2>

        <div className="bg-gray-very-dark rounded-xl border border-gray-800 overflow-hidden">
          <button className="w-full flex items-center justify-between p-4 hover:bg-gray-800/50 transition-colors">
            <span className="text-white">Conditions d'utilisation</span>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>

          <div className="border-t border-gray-800" />

          <button className="w-full flex items-center justify-between p-4 hover:bg-gray-800/50 transition-colors">
            <span className="text-white">Politique de confidentialité</span>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>

          <div className="border-t border-gray-800" />

          <button className="w-full flex items-center justify-between p-4 hover:bg-gray-800/50 transition-colors">
            <span className="text-white">Version</span>
            <span className="text-gray-400 text-sm">1.0.0</span>
          </button>
        </div>
      </div>

      <button
        onClick={handleSignOut}
        className="w-full bg-red-600/20 hover:bg-red-600/30 border border-red-600/50 text-red-400 font-semibold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
      >
        <LogOut className="w-5 h-5" />
        Se déconnecter
      </button>

      <div className="h-20" />
    </div>
  );
}
