import React, { useEffect, useState } from 'react';
import { Menu, Activity, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/auth.service';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user, isAdmin } = useAuth();
  const [backendStatus, setBackendStatus] = useState<'online' | 'offline' | 'checking'>('checking');

  useEffect(() => {
    let isMounted = true;
    const checkApi = async () => {
      try {
        const res = await authService.checkHealth();
        if (isMounted) {
          setBackendStatus(res.status === 'UP' ? 'online' : 'offline');
        }
      } catch {
        if (isMounted) {
          setBackendStatus('offline');
        }
      }
    };

    checkApi();
    const interval = setInterval(checkApi, 30000); // Polling every 30s
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-18 px-4 sm:px-8 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800"
          aria-label="Abrir menú"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
          <span>Sistema Taller</span>
          <span>/</span>
          <span className="text-amber-400 font-semibold uppercase tracking-wider">
            {isAdmin ? 'Administración General' : 'Operaciones'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Backend Health Pill */}
        <div
          title={
            backendStatus === 'online'
              ? 'Backend conectado y operativo'
              : backendStatus === 'offline'
              ? 'Backend desconectado o no disponible'
              : 'Verificando estado del servidor'
          }
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium"
        >
          <span className="relative flex h-2 w-2">
            {backendStatus === 'online' && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            )}
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                backendStatus === 'online'
                  ? 'bg-emerald-500'
                  : backendStatus === 'offline'
                  ? 'bg-rose-500'
                  : 'bg-amber-500'
              }`}
            ></span>
          </span>
          <span className="text-[11px] text-slate-300">
            {backendStatus === 'online' ? 'API Online' : backendStatus === 'offline' ? 'API Offline' : 'API Chequeando'}
          </span>
        </div>

        {/* User Role Badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800">
          {isAdmin ? (
            <ShieldCheck className="w-4 h-4 text-amber-400" />
          ) : (
            <User className="w-4 h-4 text-sky-400" />
          )}
          <span className="text-xs font-semibold text-slate-200">
            {user?.rol === 'ROLE_ADMIN' ? 'Administrador' : 'Operario'}
          </span>
        </div>
      </div>
    </header>
  );
};
