import * as React from 'react';
import { cn } from './button';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'outline'
    | 'gradeA'
    | 'gradeB'
    | 'escrowLocked'
    | 'escrowReleased';
}

export function Badge({ className, variant = 'default', children, ...props }: BadgeProps) {
  const variants = {
    default: 'bg-slate-100 text-slate-800 border-slate-200',
    primary: 'bg-[#EBF7EC] text-[#0F4A29] border-[#CDE9CE]',
    secondary: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    success: 'bg-green-50 text-green-700 border-green-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border-rose-200',
    info: 'bg-blue-50 text-blue-700 border-blue-200',
    outline: 'bg-transparent text-slate-600 border-slate-300',
    gradeA: 'bg-emerald-100/80 text-emerald-900 border-emerald-300 font-semibold',
    gradeB: 'bg-amber-100/80 text-amber-900 border-amber-300 font-semibold',
    escrowLocked: 'bg-amber-50 text-amber-800 border-amber-300 font-medium',
    escrowReleased: 'bg-emerald-50 text-emerald-800 border-emerald-300 font-medium',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
