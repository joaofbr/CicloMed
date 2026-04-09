import React from 'react';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    action?: React.ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
    return (
        <div className="mb-8 flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
                {subtitle && <p className="mt-1 text-slate-600">{subtitle}</p>}
            </div>
            {action && <div>{action}</div>}
        </div>
    );
}
