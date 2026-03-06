import { Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocation, Link } from 'react-router-dom';
import { NotificationBell } from '../context/NotificationContext';

const Header = ({ toggleSidebar }) => {
    const { user } = useAuth();
    const { pathname } = useLocation();

    const getPageName = () => {
        if (pathname === '/') return 'Dashboard';
        const path = pathname.substring(1);
        return path.charAt(0).toUpperCase() + path.slice(1);
    };

    const getInitials = (name) => {
        if (!name) return 'AD';
        return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
    };

    return (
        <header className="flex items-center justify-between px-8 py-5 bg-white dark:bg-slate-900 shadow-sm z-10 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center">
                <button
                    onClick={toggleSidebar}
                    className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 focus:outline-none lg:hidden mr-4"
                >
                    <Menu className="h-6 w-6" />
                </button>
                <div className="hidden lg:flex items-center text-sm font-medium text-brandred">
                    <span>Dashboard</span>
                    {pathname !== '/' && (
                        <>
                            <span className="mx-2 text-slate-300 dark:text-slate-600">/</span>
                            <span className="text-slate-900 dark:text-white">{getPageName()}</span>
                        </>
                    )}
                </div>
            </div>

            <div className="flex items-center space-x-4">
                <NotificationBell />

                <Link to="/profile" className="flex items-center gap-2 group">
                    <div className="inline-flex h-9 w-9 rounded-full overflow-hidden bg-brandred/10 text-brandred items-center justify-center font-bold text-sm group-hover:ring-2 group-hover:ring-brandred/30 transition-all">
                        {getInitials(user?.name)}
                    </div>
                    <div className="hidden sm:block text-right">
                        <p className="text-sm font-bold text-slate-800 dark:text-white leading-tight">{user?.name || 'Admin'}</p>
                        <p className="text-xs text-slate-400 capitalize">{user?.role || 'admin'}</p>
                    </div>
                </Link>
            </div>
        </header>
    );
};

export default Header;
