import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, Info, AlertCircle } from 'lucide-react';

const ToastContext = createContext();

const ICONS = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
};

const COLORS = {
    success: {
        light: 'bg-emerald-50 border-emerald-200 text-emerald-800',
        dark: 'dark:bg-emerald-900/30 dark:border-emerald-700 dark:text-emerald-300',
        icon: 'text-emerald-500',
        bar: 'bg-emerald-500',
    },
    error: {
        light: 'bg-red-50 border-red-200 text-red-800',
        dark: 'dark:bg-red-900/30 dark:border-red-700 dark:text-red-300',
        icon: 'text-red-500',
        bar: 'bg-red-500',
    },
    warning: {
        light: 'bg-amber-50 border-amber-200 text-amber-800',
        dark: 'dark:bg-amber-900/30 dark:border-amber-700 dark:text-amber-300',
        icon: 'text-amber-500',
        bar: 'bg-amber-500',
    },
    info: {
        light: 'bg-blue-50 border-blue-200 text-blue-800',
        dark: 'dark:bg-blue-900/30 dark:border-blue-700 dark:text-blue-300',
        icon: 'text-blue-500',
        bar: 'bg-blue-500',
    },
};

let toastId = 0;

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'info', duration = 4000) => {
        const id = ++toastId;
        setToasts(prev => [...prev, { id, message, type, duration }]);
        if (duration > 0) {
            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== id));
            }, duration);
        }
        return id;
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const toast = useCallback({
        success: (msg, dur) => addToast(msg, 'success', dur),
        error: (msg, dur) => addToast(msg, 'error', dur ?? 6000),
        warning: (msg, dur) => addToast(msg, 'warning', dur),
        info: (msg, dur) => addToast(msg, 'info', dur),
    }, [addToast]);

    return (
        <ToastContext.Provider value={toast}>
            {children}
            {/* Toast Container */}
            <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none" style={{ maxWidth: 400 }}>
                {toasts.map(t => {
                    const Icon = ICONS[t.type];
                    const color = COLORS[t.type];
                    return (
                        <div
                            key={t.id}
                            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg backdrop-blur-sm animate-slide-in ${color.light} ${color.dark}`}
                            role="alert"
                        >
                            <Icon className={`h-5 w-5 flex-shrink-0 mt-0.5 ${color.icon}`} />
                            <p className="text-sm font-medium flex-1">{t.message}</p>
                            <button
                                onClick={() => removeToast(t.id)}
                                className="flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within ToastProvider');
    return ctx;
};
