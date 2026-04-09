import React from 'react';
import { cn } from '../../../shared/utils';

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    hint?: string;
}

export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
    ({ label, error, hint, className, ...props }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
                )}
                <textarea
                    ref={ref}
                    className={cn(
                        'w-full px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-900',
                        'placeholder-slate-400 transition-colors duration-200',
                        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                        'resize-vertical',
                        error && 'border-red-300 focus:ring-red-500',
                        className
                    )}
                    {...props}
                />
                {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
                {hint && <p className="mt-1 text-sm text-slate-500">{hint}</p>}
            </div>
        );
    }
);

TextArea.displayName = 'TextArea';
