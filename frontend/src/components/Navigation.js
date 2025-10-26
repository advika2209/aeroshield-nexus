import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Network, Database, Crosshair, FileText, Rss, GraduationCap, MessageSquare, LogOut } from 'lucide-react';

const Navigation = ({ user, onLogout, activePage }) => {
  const navigate = useNavigate();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Shield, path: '/dashboard' },
    { id: 'vendors', label: 'Vendors', icon: Network, path: '/vendors' },
    { id: 'passenger-data', label: 'Data Vault', icon: Database, path: '/passenger-data' },
    { id: 'defense', label: 'Defense', icon: Crosshair, path: '/defense' },
    { id: 'reports', label: 'Reports', icon: FileText, path: '/reports' },
    { id: 'threats', label: 'Threats', icon: Rss, path: '/threats' },
    { id: 'training', label: 'Training', icon: GraduationCap, path: '/training' },
    { id: 'messages', label: 'Alerts', icon: MessageSquare, path: '/messages' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-emerald-500/20">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 neon-text" />
            <span className="text-xl font-bold neon-text" style={{ fontFamily: 'Space Grotesk' }}>AEROSHIELD</span>
          </div>

          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.path)}
                  className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                    isActive 
                      ? 'bg-emerald-500/20 text-emerald-400' 
                      : 'text-gray-400 hover:text-emerald-400 hover:bg-emerald-500/10'
                  }`}
                  data-testid={`nav-${item.id}`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs hidden sm:block">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-white">{user?.name}</p>
              <p className="text-xs text-gray-400">{user?.role}</p>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors border border-red-500/30"
              data-testid="logout-button"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;