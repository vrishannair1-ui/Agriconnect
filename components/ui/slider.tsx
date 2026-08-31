import * as React from 'react';
import { cn } from './button';

export interface SliderProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  valueDisplay?: string | number;
}

export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  ({ className, min = 0, max = 100, step = 1, value, onChange, label, valueDisplay, ...props }, ref) => {
    return (
      <div className="w-full space-y-2">
        {(label || valueDisplay !== undefined) && (
          <div className="flex justify-between items-center text-sm">
            {label && <span className="font-medium text-slate-700">{label}</span>}
            {valueDisplay !== undefined && (
              <span className="font-bold text-[#0F4A29] bg-[#EBF7EC] px-2 py-0.5 rounded text-xs">
                {valueDisplay}
              </span>
            )}
          </div>
        )}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={onChange}
          ref={ref}
          className={cn(
            'w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0F4A29]',
            className
          )}
          {...props}
        />
      </div>
    );
  }
);
Slider.displayName = 'Slider';
