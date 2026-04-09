import React from 'react';
import { X } from 'lucide-react';

interface DialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title?: string;
    description?: string;
    children?: React.ReactNode;
    footer?: React.ReactNode;
}

export function Dialog({ open, onOpenChange, title, description, children, footer }: DialogProps) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
            <div className="bg-white rounded-lg shadow-lg max-w-md w-full mx-4 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between p-6 border-b border-slate-200">
                    <div>
                        {title && <h2 className="text-lg font-semibold text-slate-900">{title}</h2>}
                        {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
                    </div>
                    <button
                        onClick={() => onOpenChange(false)}
                        className="text-slate-400 hover:text-slate-600 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>
                <div className="p-6">{children}</div>
                {footer && <div className="border-t border-slate-200 p-6 flex gap-3 justify-end">{footer}</div>}
            </div>
        </div>
    );
}
