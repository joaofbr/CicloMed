import React from 'react';
import { cn } from '../../../shared/utils';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    hint?: string;
    options: { value: string | number; label: string }[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
    ({ label, error, hint, options, className, ...props }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
                )}
                <select
                    ref={ref}
                    className={cn(
                        'w-full px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-900',
                        'transition-colors duration-200',
                        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                        error && 'border-red-300 focus:ring-red-500',
                        className
                    )}
                    {...props}
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
                {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
                {hint && <p className="mt-1 text-sm text-slate-500">{hint}</p>}
            </div>
        );
    }
);

Select.displayName = 'Select';
