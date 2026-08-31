import * as React from 'react';
import { cn } from './button';

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {}

export function Label({ className, ...props }: LabelProps) {
  return (
    <label
      className={cn(
        'text-xs font-bold leading-none text-slate-700 uppercase tracking-wider peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-1.5 block',
        className
      )}
      {...props}
    />
  );
}
