import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Film, MonitorPlay, Calendar, Pizza, ShoppingCart, LogOut, Settings, Users, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { useState, useEffect } from 'react';
import api from '../services/api';

const Sidebar = ({ isOpen }) => {
    const { pathname } = useLocation();
    const { logout } = useAuth();
    const [pendingCount, setPendingCount] = useState(0);

    useEffect(() => {
        const fetchPendingCount = async () => {
            try {
                const response = await api.get('/orders/pending-verification');
                setPendingCount(response.data.data?.length || 0);
            } catch (error) {
                console.error('Failed to fetch pending count', error);
            }
        };
        fetchPendingCount();
        const interval = setInterval(fetchPendingCount, 30000);
        return () => clearInterval(interval);
    }, []);

const links = [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard },
        { name: 'Films', path: '/films', icon: Film },
        { name: 'Studios', path: '/studios', icon: MonitorPlay },
        { name: 'Showtimes', path: '/showtimes', icon: Calendar },
        { name: 'Foods & Drinks', path: '/foods', icon: Pizza },
        { name: 'Order Management', path: '/orders', icon: ShoppingCart },
        { name: 'Employees', path: '/employees', icon: Users },
        { name: 'Notifications', path: '/notifications', icon: Bell, badge: pendingCount },
        { name: 'Settings', path: '/settings', icon: Settings },
    ];

    return (
        <div className={cn(
            "fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
            isOpen ? "translate-x-0" : "-translate-x-full"
        )}>
            {/* Logo */}
            <div className="flex items-center justify-center h-20 bg-white dark:bg-slate-900 space-x-3 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
                {/* Logo: no background box, just the image scaled up */}
                <img
                    src="/ticketoonhd.png"
                    alt="Ticketoon Logo"
                    className="h-10 w-10 object-contain"
                />
                <div className="flex flex-col">
                    <span className="text-slate-900 dark:text-white text-lg font-black leading-tight">Ticketoon</span>
                    <span className="text-brandred text-xs font-semibold">Admin Panel</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="mt-5 px-4 space-y-1 flex-1">
                {links.map((link) => {
                    const Icon = link.icon;
                    const isActive = link.path === '/'
                        ? pathname === '/'
                        : pathname.startsWith(link.path);
                    return (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={cn(
                                "flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all",
                                isActive
                                    ? "bg-brandred/10 text-brandred font-bold"
                                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-brandred dark:hover:text-brandred"
                            )}
                        >
<Icon className="h-5 w-5 mr-3 flex-shrink-0" />
                            {link.name}
                            {link.badge > 0 && (
                                <span className="ml-auto px-2 py-0.5 bg-brandred text-white text-xs font-bold rounded-full">
                                    {link.badge > 9 ? '9+' : link.badge}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Sign Out */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex-shrink-0">
                <button
                    onClick={logout}
                    className="flex items-center px-4 py-3 w-full text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-brandred dark:hover:text-brandred rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                >
                    <LogOut className="h-5 w-5 mr-3" />
                    Sign Out
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
