import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { User, Lock, Bell, Shield, ChevronRight, Save, Eye, EyeOff, Check, Moon, Sun, Monitor, Palette } from 'lucide-react';
import api from '../services/api';

const SectionHeader = ({ icon: Icon, title, description }) => (
    <div className="flex items-start gap-3 mb-5">
        <div className="p-2.5 bg-brandred/10 rounded-lg">
            <Icon className="h-5 w-5 text-brandred" />
        </div>
        <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{title}</h2>
            <p className="text-sm text-slate-500 mt-0.5">{description}</p>
        </div>
    </div>
);

const Profile = () => {
    const { user, logout } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const toast = useToast();

    // Password state
    const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
    const [showPw, setShowPw] = useState({ current: false, newPw: false, confirm: false });
    const [pwLoading, setPwLoading] = useState(false);

    // Notifications state (persistent in localStorage)
    const [notifSettings, setNotifSettings] = useState(() => {
        try {
            const stored = localStorage.getItem('ticketoon-notif-prefs');
            return stored ? JSON.parse(stored) : {
                newOrders: true, lowStock: true, systemAlerts: false, dailySummary: true,
            };
        } catch { return { newOrders: true, lowStock: true, systemAlerts: false, dailySummary: true }; }
    });

    useEffect(() => {
        localStorage.setItem('ticketoon-notif-prefs', JSON.stringify(notifSettings));
    }, [notifSettings]);

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (pwForm.newPw !== pwForm.confirm) {
            toast.error('New password and confirmation do not match.');
            return;
        }
        if (pwForm.newPw.length < 6) {
            toast.error('Password must be at least 6 characters.');
            return;
        }
        setPwLoading(true);
        try {
            await api.put('/auth/change-password', {
                current_password: pwForm.current,
                new_password: pwForm.newPw,
            });
            toast.success('Password changed successfully!');
            setPwForm({ current: '', newPw: '', confirm: '' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to change password.');
        } finally {
            setPwLoading(false);
        }
    };

    const getInitials = (name) => {
        if (!name) return 'AD';
        return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
    };

    const toggleNotif = (key) => {
        setNotifSettings(prev => {
            const updated = { ...prev, [key]: !prev[key] };
            toast.info(`${key === 'newOrders' ? 'Order alerts' : key === 'lowStock' ? 'Low stock alerts' : key === 'dailySummary' ? 'Daily summary' : 'System alerts'} ${updated[key] ? 'enabled' : 'disabled'}`);
            return updated;
        });
    };

    return (
        <div className="max-w-4xl mx-auto pb-12">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">Profile & Settings</h1>
                <p className="text-sm text-slate-500 mt-1">Manage your account details and system preferences</p>
            </div>

            {/* Profile Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden mb-6">
                <div className="h-28 bg-gradient-to-r from-brandred via-rose-500 to-orange-400 relative">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djZoLTZWMzRoNnptLTMwIDB2Nmg2VjM0SDB6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30"></div>
                </div>
                <div className="px-6 pb-6">
                    <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 mb-5">
                        <div className="h-24 w-24 rounded-2xl bg-white dark:bg-slate-800 border-4 border-white dark:border-slate-900 shadow-lg flex items-center justify-center text-brandred font-black text-3xl">
                            {getInitials(user?.name)}
                        </div>
                        <div className="sm:mb-1">
                            <h3 className="text-xl font-black text-slate-900 dark:text-white">{user?.name || 'Admin User'}</h3>
                            <p className="text-sm text-slate-500">{user?.email || 'admin@ticketoon.com'}</p>
                        </div>
                        <div className="sm:ml-auto sm:mb-1">
                            <span className="px-3 py-1 bg-brandred/10 text-brandred text-xs font-bold rounded-full uppercase tracking-wider">
                                {user?.role || 'Admin'}
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {[
                            { label: 'Account Status', value: 'Active', valueClass: 'text-emerald-600 dark:text-emerald-400 font-bold' },
                            { label: 'Role', value: (user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)) || 'Admin', valueClass: 'font-semibold text-slate-800 dark:text-slate-200' },
                            { label: 'Last Login', value: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }), valueClass: 'text-slate-600 dark:text-slate-400' },
                        ].map(({ label, value, valueClass }) => (
                            <div key={label} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</p>
                                <p className={`text-sm mt-1 ${valueClass}`}>{value}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Dark Mode Toggle */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6">
                    <SectionHeader icon={Palette} title="Appearance" description="Customize the look and feel" />
                    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-3">
                            {isDark ? <Moon className="h-5 w-5 text-indigo-400" /> : <Sun className="h-5 w-5 text-amber-500" />}
                            <div>
                                <p className="text-sm font-bold text-slate-900 dark:text-white">
                                    {isDark ? 'Dark Mode' : 'Light Mode'}
                                </p>
                                <p className="text-xs text-slate-500">
                                    {isDark ? 'Easy on the eyes at night' : 'Bright and clean interface'}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={toggleTheme}
                            className={`relative inline-flex h-7 w-14 flex-shrink-0 rounded-full border-2 transition-colors duration-300 ease-in-out focus:outline-none cursor-pointer ${isDark ? 'bg-indigo-500 border-indigo-500' : 'bg-slate-300 border-slate-300'}`}
                            aria-pressed={isDark}
                        >
                            <span className={`pointer-events-none inline-flex h-6 w-6 rounded-full bg-white shadow-lg transform ring-0 transition-all duration-300 ease-in-out items-center justify-center ${isDark ? 'translate-x-7' : 'translate-x-0'}`}>
                                {isDark ? <Moon className="h-3.5 w-3.5 text-indigo-500" /> : <Sun className="h-3.5 w-3.5 text-amber-500" />}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Notification Preferences */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6">
                    <SectionHeader icon={Bell} title="Notification Preferences" description="Choose which alerts you want to receive" />
                    <div className="space-y-3">
                        {[
                            { key: 'newOrders', label: 'New Order Alerts', desc: 'Get notified when a new ticket order is placed' },
                            { key: 'lowStock', label: 'Low Food Stock', desc: 'Alert when stock falls below 10 units' },
                            { key: 'dailySummary', label: 'Daily Summary', desc: 'Daily report of sales and operations' },
                            { key: 'systemAlerts', label: 'System Alerts', desc: 'Critical system errors and maintenance alerts' },
                        ].map(({ key, label, desc }) => (
                            <div key={key} className="flex items-start justify-between gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</p>
                                    <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => toggleNotif(key)}
                                    className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 transition-colors duration-200 ease-in-out focus:outline-none cursor-pointer ${notifSettings[key] ? 'bg-brandred border-brandred' : 'bg-slate-200 dark:bg-slate-600 border-slate-200 dark:border-slate-600'}`}
                                    aria-pressed={notifSettings[key]}
                                >
                                    <span className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transform ring-0 transition duration-200 ease-in-out ${notifSettings[key] ? 'translate-x-5' : 'translate-x-0'}`} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Change Password */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6">
                    <SectionHeader icon={Lock} title="Change Password" description="Update your admin account password" />
                    <form onSubmit={handleChangePassword} className="space-y-4">
                        {[
                            { field: 'current', label: 'Current Password' },
                            { field: 'newPw', label: 'New Password' },
                            { field: 'confirm', label: 'Confirm New Password' },
                        ].map(({ field, label }) => (
                            <div key={field} className="relative">
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">{label}</label>
                                <input
                                    type={showPw[field] ? 'text' : 'password'}
                                    value={pwForm[field]}
                                    onChange={e => setPwForm(prev => ({ ...prev, [field]: e.target.value }))}
                                    className="w-full pr-10 pl-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred transition-all text-slate-700 dark:text-white"
                                    placeholder="••••••••"
                                    required
                                />
                                <button type="button"
                                    onClick={() => setShowPw(prev => ({ ...prev, [field]: !prev[field] }))}
                                    className="absolute right-3 top-8 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                                    {showPw[field] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        ))}
                        <button type="submit" disabled={pwLoading}
                            className="w-full flex items-center justify-center gap-2 py-2.5 bg-brandred text-white text-sm font-bold rounded-lg hover:bg-brandred/90 active:scale-95 transition-all disabled:opacity-60">
                            {pwLoading ? <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span> : <Save className="h-4 w-4" />}
                            {pwLoading ? 'Changing...' : 'Update Password'}
                        </button>
                    </form>
                </div>

                {/* System Info + Account Actions */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6">
                        <SectionHeader icon={Shield} title="System Information" description="Technical details" />
                        <div className="space-y-2.5">
                            {[
                                { label: 'Application', value: 'Ticketoon Admin' },
                                { label: 'Version', value: 'v1.2.0' },
                                { label: 'Stack', value: 'React + Node.js' },
                                { label: 'Database', value: 'MySQL (Prisma)' },
                                { label: 'Status', value: 'Online', valueClass: 'text-emerald-600 dark:text-emerald-400 font-bold' },
                            ].map(({ label, value, valueClass }) => (
                                <div key={label} className="flex items-center justify-between py-2 border-b border-slate-50 dark:border-slate-800 last:border-b-0">
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</span>
                                    <span className={`text-sm ${valueClass || 'text-slate-700 dark:text-slate-300 font-medium'}`}>{value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6">
                        <SectionHeader icon={User} title="Quick Links" description="Common admin actions" />
                        <div className="space-y-1.5">
                            {[
                                { label: 'Manage Films', href: '/films' },
                                { label: 'Schedule Showtimes', href: '/showtimes' },
                                { label: 'Food Inventory', href: '/foods' },
                                { label: 'View Orders', href: '/orders' },
                            ].map(({ label, href }) => (
                                <a key={label} href={href}
                                    className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all group">
                                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 group-hover:text-brandred transition-colors">{label}</p>
                                    <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-brandred transition-colors" />
                                </a>
                            ))}
                        </div>
                        <button onClick={logout}
                            className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 text-sm font-bold text-brandred border border-brandred/30 rounded-xl hover:bg-brandred/5 active:scale-95 transition-all">
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
