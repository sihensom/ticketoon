import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { X, Bell, Film, Pizza, Calendar, LogIn, Trash2, PlusCircle, Pencil } from 'lucide-react';

const NotificationContext = createContext();

const ACTION_ICONS = {
    create: PlusCircle,
    update: Pencil,
    delete: Trash2,
    login: LogIn,
    film: Film,
    food: Pizza,
    showtime: Calendar,
};

let notiId = 0;

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState(() => {
        try {
            const stored = localStorage.getItem('ticketoon-notifications');
            return stored ? JSON.parse(stored) : [];
        } catch { return []; }
    });
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        localStorage.setItem('ticketoon-notifications', JSON.stringify(notifications.slice(0, 50)));
    }, [notifications]);

    const addNotification = useCallback((message, type = 'info', category = 'general') => {
        const id = ++notiId;
        const noti = {
            id,
            message,
            type,
            category,
            timestamp: new Date().toISOString(),
            read: false,
        };
        setNotifications(prev => [noti, ...prev].slice(0, 50));
    }, []);

    const markAllRead = useCallback(() => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }, []);

    const clearAll = useCallback(() => {
        setNotifications([]);
    }, []);

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <NotificationContext.Provider value={{
            notifications, addNotification, markAllRead, clearAll,
            unreadCount, isOpen, setIsOpen,
        }}>
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => {
    const ctx = useContext(NotificationContext);
    if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
    return ctx;
};

// Bell + dropdown component
export const NotificationBell = () => {
    const { notifications, unreadCount, isOpen, setIsOpen, markAllRead, clearAll } = useNotifications();

    return (
        <div className="relative">
            <button
                onClick={() => { setIsOpen(!isOpen); if (!isOpen) markAllRead(); }}
                className="relative text-slate-400 dark:text-slate-500 hover:text-brandred transition-colors"
            >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 flex items-center justify-center bg-brandred text-white text-[10px] font-bold rounded-full ring-2 ring-white dark:ring-slate-900">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700">
                            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Notifications</h3>
                            {notifications.length > 0 && (
                                <button onClick={clearAll} className="text-xs text-slate-400 hover:text-brandred transition-colors">
                                    Clear all
                                </button>
                            )}
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="px-4 py-8 text-center text-sm text-slate-400">
                                    No notifications yet
                                </div>
                            ) : (
                                notifications.slice(0, 20).map(n => {
                                    const Icon = ACTION_ICONS[n.category] || Bell;
                                    return (
                                        <div key={n.id} className={`flex items-start gap-3 px-4 py-3 border-b border-slate-50 dark:border-slate-700/50 last:border-0 ${!n.read ? 'bg-brandred/5' : ''}`}>
                                            <div className="p-1.5 bg-brandred/10 rounded-lg flex-shrink-0 mt-0.5">
                                                <Icon className="h-3.5 w-3.5 text-brandred" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm text-slate-700 dark:text-slate-300">{n.message}</p>
                                                <p className="text-xs text-slate-400 mt-0.5">
                                                    {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
