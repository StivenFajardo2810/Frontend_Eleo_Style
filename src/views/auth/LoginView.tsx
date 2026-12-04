import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Sparkles, Mail, Lock, KeyRound, AlertCircle } from 'lucide-react';
import { getErrorMessage } from '../../services/api.client';

export const LoginView: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('admin@eleostyle.com');
  const [password, setPassword] = useState('Admin123*');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Por favor complete todos los campos.');
      return;
    }

    try {
      setIsLoading(true);
      setErrorMsg(null);
      const res = await login({ email, password });
      toast.success(`¡Bienvenido de nuevo, ${res.nombre}!`, 'Sesión iniciada correctamente');
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = getErrorMessage(err, 'Credenciales incorrectas o servidor no disponible.');
      setErrorMsg(msg);
      toast.error('Error de autenticación', msg);
    } finally {
      setIsLoading(false);
    }
  };

  const setDemoCredentials = () => {
    setEmail('admin@eleostyle.com');
    setPassword('Admin123*');
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-atelier-charcoal flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main card */}
      <div className="w-full max-w-md glass-card rounded-3xl p-8 sm:p-10 border border-slate-700/60 shadow-2xl relative z-10 animate-in zoom-in-95 duration-300">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 via-brand-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/25 mb-4 text-slate-950">
            <Sparkles className="w-7 h-7 fill-slate-950" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif tracking-wide text-slate-100">
            ELEO <span className="gold-gradient-text font-serif">STYLE</span>
          </h1>
          <p className="text-xs text-amber-400/80 uppercase tracking-widest font-semibold mt-1">
            Atelier de Confección & Sastrería
          </p>
          <p className="text-xs text-slate-400 mt-2">
            Ingresa tus credenciales para acceder al panel de gestión
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-6 p-3.5 rounded-xl bg-rose-950/80 border border-rose-500/30 flex items-start gap-2.5 text-xs text-rose-300 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Correo Electrónico"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ejemplo@eleostyle.com"
            leftIcon={<Mail className="w-4 h-4" />}
            required
          />

          <Input
            label="Contraseña"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            leftIcon={<Lock className="w-4 h-4" />}
            required
          />

          <div className="pt-2">
            <Button
              type="submit"
              variant="gold"
              size="lg"
              className="w-full"
              isLoading={isLoading}
            >
              Iniciar Sesión
            </Button>
          </div>
        </form>

        {/* Link al Portal de Clientes */}
        <div className="mt-6 pt-5 border-t border-slate-800/80 text-center">
          <p className="text-xs text-slate-400 mb-2">¿Eres cliente y quieres revisar tu confección?</p>
          <Link
            to="/seguimiento"
            className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-amber-500/30 text-xs font-semibold text-amber-300 hover:text-amber-200 transition-all shadow-sm"
          >
            <span>Consultar Estado de mi Pedido</span>
            <Sparkles className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Demo helper pill */}
          <div className="mt-4 pt-4 border-t border-slate-800/60 text-center">
            <p className="text-[11px] text-slate-400 mb-2">Credenciales de prueba del sistema:</p>
            <button
              type="button"
              onClick={setDemoCredentials}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 text-[11px] font-mono text-amber-300 transition-colors"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>admin@eleostyle.com / Admin123*</span>
            </button>
          </div>
        </div>
      </div>
      );
};
