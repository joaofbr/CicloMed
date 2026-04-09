import { cn } from '../../../shared/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
    children: React.ReactNode;
}

const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 border border-transparent',
    secondary: 'bg-white text-slate-900 hover:bg-slate-50 border border-slate-300',
    danger: 'bg-red-600 text-white hover:bg-red-700 border border-transparent',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 border border-transparent',
};

const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-base',
};

export function Button({
    variant = 'primary',
    size = 'md',
    isLoading,
    disabled,
    children,
    className,
    ...props
}: ButtonProps) {
    return (
        <button
            disabled={disabled || isLoading}
            className={cn(
                'inline-flex items-center justify-center font-medium rounded-lg transition-colors duration-200',
                variantClasses[variant],
                sizeClasses[size],
                (disabled || isLoading) && 'opacity-50 cursor-not-allowed',
                className
            )}
            {...props}
        >
            {isLoading ? 'Carregando...' : children}
        </button>
    );
}
