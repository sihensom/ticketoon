import { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import {
    Users, Plus, Pencil, Trash2, Search, X, Eye,
    ShoppingCart, Coffee, TrendingUp, Shield, User as UserIcon,
    Mail, Lock, ChevronDown, Star, Clock
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useNotifications } from '../context/NotificationContext';

const ROLE_OPTIONS = [
    { value: 'kasir', label: '🧑‍💼 Kasir', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
    { value: 'admin', label: '🛡️ Admin', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' },
];

const RoleBadge = ({ role }) => {
    const r = ROLE_OPTIONS.find(o => o.value === role) || ROLE_OPTIONS[0];
    return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${r.color}`}>{r.label}</span>;
};

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [currentEmp, setCurrentEmp] = useState(null);
    const [detailEmp, setDetailEmp] = useState(null);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'kasir' });
    const toast = useToast();
    const { addNotification } = useNotifications();

    const fetchAll = async () => {
        try {
            const [empRes, statRes] = await Promise.all([
                api.get('/employees'),
                api.get('/employees/stats'),
            ]);
            setEmployees(empRes.data.data || []);
            setStats(statRes.data.data);
        } catch (err) {
            toast.error('Failed to load employees');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchAll(); }, []);

    const openCreate = () => {
        setCurrentEmp(null);
        setForm({ name: '', email: '', password: '', role: 'kasir' });
        setIsModalOpen(true);
    };

    const openEdit = (emp) => {
        setCurrentEmp(emp);
        setForm({ name: emp.name, email: emp.email, password: '', role: emp.role });
        setIsModalOpen(true);
    };

    const openDetail = async (emp) => {
        setDetailEmp(null);
        setIsDetailOpen(true);
        try {
            const res = await api.get(`/employees/${emp.id}`);
            setDetailEmp(res.data.data);
        } catch { toast.error('Failed to load employee detail'); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentEmp && form.password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }
        setSaving(true);
        try {
            const payload = { ...form };
            if (currentEmp && !payload.password) delete payload.password;

            if (currentEmp) {
                await api.put(`/employees/${currentEmp.id}`, payload);
                toast.success(`${payload.name} updated`);
            } else {
                await api.post('/employees', payload);
                toast.success(`${payload.name} added as ${payload.role}`);
                addNotification(`New employee "${payload.name}" added`, 'success', 'create');
            }
            setIsModalOpen(false);
            fetchAll();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save employee');
        } finally { setSaving(false); }
    };

    const handleDelete = async (emp) => {
        if (emp.role === 'admin') { toast.error('Cannot delete admin account'); return; }
        try {
            await api.delete(`/employees/${emp.id}`);
            toast.success(`${emp.name} deleted`);
            addNotification(`Employee "${emp.name}" removed`, 'info', 'delete');
            fetchAll();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete');
        }
    };

    const filtered = employees.filter(e => {
        const matchSearch = e.name.toLowerCase().includes(search.toLowerCase()) ||
            e.email.toLowerCase().includes(search.toLowerCase());
        const matchRole = roleFilter === 'all' || e.role === roleFilter;
        return matchSearch && matchRole;
    });

    const initials = (name) => name?.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase() || 'EE';
    const avatarColor = (id) => ['bg-blue-500', 'bg-violet-500', 'bg-emerald-500', 'bg-rose-500', 'bg-amber-500', 'bg-cyan-500'][id % 6];

    return (
        <div className="max-w-7xl mx-auto pb-10">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white">Employee Management</h1>
                    <p className="text-sm text-slate-500 mt-1">Manage staff accounts and monitor cashier activity</p>
                </div>
                <button onClick={openCreate}
                    className="flex items-center gap-2 px-4 py-2.5 bg-brandred text-white text-sm font-bold rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                    <Plus className="h-4 w-4" /> Add Employee
                </button>
            </div>

            {/* Stats Cards */}
            {stats && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {[
                        { label: 'Total Staff', value: stats.total, icon: Users, color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-900/20' },
                        { label: 'Kasir', value: stats.kasir, icon: ShoppingCart, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
                        { label: 'Admin', value: stats.admins, icon: Shield, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
                        { label: 'Total Orders', value: employees.reduce((s, e) => s + (e._count?.orders || 0), 0), icon: TrendingUp, color: 'text-brandred', bg: 'bg-brandred/10' },
                    ].map(({ label, value, icon: Icon, color, bg }) => (
                        <div key={label} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm p-5 flex items-center gap-4">
                            <div className={`p-3 rounded-xl ${bg}`}><Icon className={`h-5 w-5 ${color}`} /></div>
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</p>
                                <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{value}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Top Performers */}
            {stats?.topCashiers?.length > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm p-5 mb-6">
                    <div className="flex items-center gap-3 mb-4">
                        <Star className="h-5 w-5 text-amber-500" />
                        <h2 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Top Performing Kasir</h2>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {stats.topCashiers.map((emp, i) => (
                            <div key={emp.id} className="flex items-center gap-3 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                                <div className={`h-8 w-8 rounded-full ${avatarColor(emp.id)} flex items-center justify-center text-white text-xs font-black`}>
                                    {initials(emp.name)}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-800 dark:text-white">{emp.name}</p>
                                    <p className="text-xs text-slate-500">{emp._count.orders} orders</p>
                                </div>
                                {i === 0 && <span className="text-lg">🏆</span>}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm p-4 flex flex-col sm:flex-row gap-3 mb-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search by name or email..."
                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 text-slate-700 dark:text-slate-200 placeholder-slate-400 transition-all"
                    />
                </div>
                <div className="relative">
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                    <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
                        className="appearance-none pr-9 pl-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none text-slate-700 dark:text-slate-200 cursor-pointer min-w-[140px]">
                        <option value="all">All Roles</option>
                        <option value="kasir">Kasir</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
            </div>

            {/* Employee Table */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        {filtered.length} {filtered.length === 1 ? 'Employee' : 'Employees'}
                    </h2>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-24">
                        <div className="animate-spin h-8 w-8 border-4 border-brandred border-t-transparent rounded-full"></div>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24">
                        <Users className="h-12 w-12 text-slate-200 dark:text-slate-700 mb-4" />
                        <p className="text-slate-500 font-medium">No employees found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                            <thead className="bg-slate-50/60 dark:bg-slate-800/50">
                                <tr>
                                    {['Employee', 'Role', 'Total Orders', 'Joined', 'Actions'].map(h => (
                                        <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                {filtered.map(emp => (
                                    <tr key={emp.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors group">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`h-9 w-9 rounded-full ${avatarColor(emp.id)} flex items-center justify-center text-white text-xs font-black flex-shrink-0`}>
                                                    {initials(emp.name)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900 dark:text-white">{emp.name}</p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">{emp.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4"><RoleBadge role={emp.role} /></td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <ShoppingCart className="h-4 w-4 text-slate-400" />
                                                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{emp._count?.orders || 0}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-xs text-slate-500 dark:text-slate-400">
                                            {new Date(emp.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => openDetail(emp)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors" title="View Activity">
                                                    <Eye className="h-4 w-4" />
                                                </button>
                                                <button onClick={() => openEdit(emp)} className="p-1.5 text-slate-400 hover:text-brandred hover:bg-brandred/10 rounded-lg transition-colors" title="Edit">
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                {emp.role !== 'admin' && (
                                                    <button onClick={() => handleDelete(emp)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors" title="Delete">
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* ─── Add/Edit Modal ─── */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsModalOpen(false)}>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800">
                            <h2 className="text-lg font-black text-slate-900 dark:text-white">
                                {currentEmp ? 'Edit Employee' : 'Add New Employee'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Full Name *</label>
                                <div className="relative">
                                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                                        placeholder="e.g. Budi Santoso"
                                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 text-slate-700 dark:text-white" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Email *</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                                        placeholder="kasir@ticketoon.com"
                                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 text-slate-700 dark:text-white" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                                    Password {currentEmp && <span className="text-slate-400 font-normal">(leave blank to keep current)</span>}
                                    {!currentEmp && ' *'}
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                                        placeholder={currentEmp ? '••••••••' : 'Min. 6 characters'}
                                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 text-slate-700 dark:text-white" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">Role *</label>
                                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
                                    className="w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 text-slate-700 dark:text-white">
                                    {ROLE_OPTIONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                                </select>
                            </div>
                        </form>
                        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                            <button type="button" onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-white dark:hover:bg-slate-700 transition-colors">
                                Cancel
                            </button>
                            <button disabled={saving} onClick={handleSubmit}
                                className="px-5 py-2.5 text-sm font-bold text-white bg-brandred rounded-lg hover:bg-red-700 disabled:opacity-60 transition-colors">
                                {saving ? 'Saving...' : currentEmp ? 'Update' : 'Add Employee'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ─── Detail / Activity Modal ─── */}
            {isDetailOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsDetailOpen(false)}>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800">
                            <h2 className="text-lg font-black text-slate-900 dark:text-white">Employee Activity</h2>
                            <button onClick={() => setIsDetailOpen(false)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        {!detailEmp ? (
                            <div className="flex items-center justify-center py-20">
                                <div className="animate-spin h-8 w-8 border-4 border-brandred border-t-transparent rounded-full"></div>
                            </div>
                        ) : (
                            <div className="px-6 py-5">
                                {/* Employee Info */}
                                <div className="flex items-center gap-4 mb-6">
                                    <div className={`h-14 w-14 rounded-2xl ${avatarColor(detailEmp.id)} flex items-center justify-center text-white text-lg font-black`}>
                                        {initials(detailEmp.name)}
                                    </div>
                                    <div>
                                        <p className="text-xl font-black text-slate-900 dark:text-white">{detailEmp.name}</p>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">{detailEmp.email}</p>
                                        <RoleBadge role={detailEmp.role} />
                                    </div>
                                    <div className="ml-auto text-right">
                                        <p className="text-3xl font-black text-brandred">{detailEmp._count?.orders || 0}</p>
                                        <p className="text-xs text-slate-500">Total Orders</p>
                                    </div>
                                </div>

                                {/* Recent Orders */}
                                <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Recent Transactions</h3>
                                {detailEmp.orders?.length === 0 ? (
                                    <div className="text-center py-8">
                                        <ShoppingCart className="h-8 w-8 text-slate-200 dark:text-slate-700 mx-auto mb-2" />
                                        <p className="text-sm text-slate-500">No orders yet</p>
                                    </div>
                                ) : (
                                    <div className="space-y-2 max-h-60">
                                        {detailEmp.orders?.map(order => (
                                            <div key={order.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                                <div>
                                                    <p className="text-sm font-bold text-slate-800 dark:text-white font-mono">#{order.order_code}</p>
                                                    <p className="text-xs text-slate-500">{new Date(order.created_at).toLocaleString('id-ID')}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm font-bold text-slate-800 dark:text-white">Rp {Number(order.total_price || 0).toLocaleString()}</p>
                                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${order.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : order.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                                                        {order.status}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <p className="text-xs text-slate-400 mt-3 text-center">Showing last 10 orders</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Employees;
