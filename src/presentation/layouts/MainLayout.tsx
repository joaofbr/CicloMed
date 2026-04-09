import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Activity, Users, Menu, X, Pill } from 'lucide-react';
import { APP_NAME } from '../../shared/constants';
import { cn } from '../../shared/utils';

interface MainLayoutProps {
    children?: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = React.useState(true);
    const location = useLocation();

    const isActive = (path: string) => location.pathname === path;

    const menuItems = [
        {
            label: 'Dashboard',
            path: '/',
            icon: Activity,
        },
        {
            label: 'Pacientes',
            path: '/patients',
            icon: Users,
        },
        {
            label: 'Medicamentos',
            path: '/medications',
            icon: Pill,
        },
    ];

    return (
        <div className="flex h-screen bg-slate-50">
            {/* Sidebar */}
            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transition-transform duration-200 lg:relative lg:translate-x-0',
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                )}
            >
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="flex items-center justify-between p-6 border-b border-slate-200">
                        <Link to="/" className="flex items-center gap-3 font-bold text-lg text-slate-900">
                            <Activity className="text-blue-600" size={28} />
                            {APP_NAME}
                        </Link>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden text-slate-500 hover:text-slate-700"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-6 space-y-2">
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            const active = isActive(item.path);

                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={cn(
                                        'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200',
                                        active
                                            ? 'bg-blue-600 text-white'
                                            : 'text-slate-700 hover:bg-slate-100'
                                    )}
                                >
                                    <Icon size={20} />
                                    <span className="font-medium">{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Footer */}
                    <div className="p-6 border-t border-slate-200">
                        <p className="text-xs text-slate-500 text-center">
                            CicloMed v1.0.0
                        </p>
                    </div>
                </div>
            </aside>

            {/* Main content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Top bar */}
                <header className="bg-white border-b border-slate-200 px-6 py-4 lg:hidden flex items-center justify-between">
                    <h1 className="text-lg font-bold text-slate-900">{APP_NAME}</h1>
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="text-slate-500 hover:text-slate-700"
                    >
                        <Menu size={24} />
                    </button>
                </header>

                {/* Content */}
                <main className="flex-1 overflow-auto p-6">
                    {children}
                </main>
            </div>

            {/* Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}
        </div>
    );
}
