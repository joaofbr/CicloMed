import { PatientStatusLabels, PatientStatusColors } from '../../../domain';
import type { PatientStatus } from '../../../domain';
import { cn } from '../../../shared/utils';

interface StatusBadgeProps {
    status: PatientStatus;
    size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
};

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
    const label = PatientStatusLabels[status];
    const colorClass = PatientStatusColors[status];
    const sizeClass = sizeClasses[size];

    return (
        <span
            className={cn(
                'inline-flex items-center font-medium rounded-lg border transition-colors',
                sizeClass,
                colorClass
            )}
        >
            {label}
        </span>
    );
}
