import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Scissors,
  Users,
  Layers,
  ShieldAlert,
  LogOut,
  Sparkles,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onCloseMobile }) => {
  const { user, isAdmin, logout } = useAuth();

  const navItems = [
    {
      to: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      adminOnly: false,
    },
    {
      to: '/pedidos',
      label: 'Pedidos & Confección',
      icon: Scissors,
      adminOnly: false,
    },
    {
      to: '/clientes',
      label: 'Clientes',
      icon: Users,
      adminOnly: false,
    },
    {
      to: '/catalogos',
      label: 'Catálogos & Prendas',
      icon: Layers,
      adminOnly: false,
    },
    {
      to: '/seguimiento',
      label: 'Portal Seguimiento',
      icon: Search,
      adminOnly: false,
    },
    {
      to: '/usuarios',
      label: 'Usuarios & Accesos',
      icon: ShieldAlert,
      adminOnly: true,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm md:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Aside */}
      <aside
        className={`fixed top-0 left-0 z-40 h-screen w-72 flex flex-col bg-slate-950 border-r border-slate-800/80 transition-transform duration-300 ease-in-out md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        {/* Brand Header */}
        <div className="flex items-center gap-3.5 px-6 py-6 border-b border-slate-800/60">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-brand-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950">
            <Sparkles className="w-5 h-5 fill-slate-950" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-serif tracking-wider text-slate-100 flex items-center gap-1.5">
              ELEO <span className="gold-gradient-text font-serif">STYLE</span>
            </h1>
            <p className="text-[10px] text-amber-400/80 uppercase tracking-widest font-semibold">
              Atelier & Sastrería
            </p>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3">
            Menú Principal
          </p>
          {navItems
            .filter((item) => !item.adminOnly || isAdmin)
            .map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30 shadow-sm shadow-amber-500/10'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 transition-transform group-hover:scale-110" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
        </div>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-slate-800/60">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center font-bold text-amber-300 text-sm">
              {user?.nombre?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-200 truncate">{user?.nombre || 'Usuario'}</p>
              <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
            </div>
            <button
              onClick={logout}
              title="Cerrar sesión"
              className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
