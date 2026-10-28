import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Sparkles, Home, Scissors } from 'lucide-react';

export const NotFoundView: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-atelier-charcoal flex flex-col items-center justify-center p-4 text-center">
      <div className="p-4 rounded-3xl bg-amber-500/10 border border-amber-500/20 text-amber-400 mb-6">
        <Scissors className="w-16 h-16" />
      </div>
      <h1 className="text-6xl font-bold font-serif text-slate-100">404</h1>
      <h2 className="text-xl font-bold font-serif gold-gradient-text mt-2">
        Patrón o Página No Encontrada
      </h2>
      <p className="text-xs sm:text-sm text-slate-400 max-w-md mt-2 mb-8 leading-relaxed">
        El recurso o la sección a la que intentas acceder no existe en el sistema del atelier o fue reubicada.
      </p>
      <Button
        variant="gold"
        size="lg"
        onClick={() => navigate('/dashboard')}
        leftIcon={<Home className="w-5 h-5" />}
      >
        Volver al Dashboard
      </Button>
    </div>
  );
};
