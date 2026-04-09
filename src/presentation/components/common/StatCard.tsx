import React from 'react';
import { cn } from '../../../shared/utils';

interface StatCardProps {
    title: string;
    value: number | string;
    icon?: React.ReactNode;
    color?: 'blue' | 'green' | 'red' | 'amber' | 'slate';
    trendValue?: string;
    onClick?: () => void;
}

const colorClasses = {
    blue: 'bg-blue-50 border-blue-200',
    green: 'bg-green-50 border-green-200',
    red: 'bg-red-50 border-red-200',
    amber: 'bg-amber-50 border-amber-200',
    slate: 'bg-slate-50 border-slate-200',
};

const iconColorClasses = {
    blue: 'text-blue-600',
    green: 'text-green-600',
    red: 'text-red-600',
    amber: 'text-amber-600',
    slate: 'text-slate-600',
};

export function StatCard({
    title,
    value,
    icon,
    color = 'slate',
    trendValue,
    onClick,
}: StatCardProps) {
    return (
        <div
            onClick={onClick}
            className={cn(
                'rounded-lg border p-6 transition-all duration-200',
                colorClasses[color],
                onClick && 'cursor-pointer hover:shadow-md'
            )}
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-600">{title}</p>
                    <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
                    {trendValue && (
                        <p className="mt-2 text-xs font-medium text-slate-500">{trendValue}</p>
                    )}
                </div>
                {icon && <div className={cn('text-2xl', iconColorClasses[color])}>{icon}</div>}
            </div>
        </div>
    );
}
