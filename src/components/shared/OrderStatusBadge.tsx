import React from 'react';
import { EstadoPedido } from '../../models/pedido.model';
import { Clock, Sparkles, CheckCircle2 } from 'lucide-react';

interface OrderStatusBadgeProps {
  estado: EstadoPedido;
  size?: 'sm' | 'md';
}

export const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({ estado, size = 'md' }) => {
  const config = {
    EN_PROCESO: {
      label: 'En Proceso',
      icon: Clock,
      classes: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    },
    LISTO_PARA_ENTREGAR: {
      label: 'Listo para Entrega',
      icon: Sparkles,
      classes: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    },
    ENTREGADO: {
      label: 'Entregado',
      icon: CheckCircle2,
      classes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    },
  };

  const current = config[estado] || {
    label: estado,
    icon: Clock,
    classes: 'bg-slate-800 text-slate-300 border-slate-700',
  };

  const Icon = current.icon;
  const sizeClasses = size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-lg border backdrop-blur-sm ${sizeClasses} ${current.classes}`}
    >
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{current.label}</span>
    </span>
  );
};
