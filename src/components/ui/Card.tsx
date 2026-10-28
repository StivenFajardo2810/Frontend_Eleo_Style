import React, { HTMLAttributes } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'interactive';
  glow?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'glass',
  glow = false,
  className = '',
  ...props
}) => {
  const variantStyles = {
    default: 'bg-slate-900/90 border border-slate-800/80',
    glass: 'glass-card',
    interactive: 'glass-card transition-all duration-300 hover:border-amber-500/40 hover:-translate-y-0.5 hover:shadow-glow-gold cursor-pointer',
  };

  return (
    <div
      className={`rounded-2xl p-6 ${variantStyles[variant]} ${glow ? 'shadow-glow-gold' : 'shadow-xl shadow-black/20'} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => (
  <div className={`mb-4 flex items-center justify-between gap-4 ${className}`} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<HTMLAttributes<HTMLHeadingElement>> = ({ children, className = '', ...props }) => (
  <h3 className={`text-lg font-bold text-slate-100 tracking-tight ${className}`} {...props}>
    {children}
  </h3>
);

export const CardDescription: React.FC<HTMLAttributes<HTMLParagraphElement>> = ({ children, className = '', ...props }) => (
  <p className={`text-xs text-slate-400 leading-relaxed ${className}`} {...props}>
    {children}
  </p>
);
