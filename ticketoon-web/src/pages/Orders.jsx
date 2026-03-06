import { useState, useEffect } from 'react';
import { Search, Filter, Download, Eye, ShoppingCart, TrendingUp, Clock, CheckCircle, AlertCircle, ChevronDown } from 'lucide-react';
import api from '../services/api';

const statusConfig = {
    paid: { label: 'Paid', bg: 'bg-emerald-100', text: 'text-emerald-800', dot: 'bg-emerald-500' },
    pending: { label: 'Pending', bg: 'bg-amber-100', text: 'text-amber-800', dot: 'bg-amber-500' },
    cancelled: { label: 'Cancelled', bg: 'bg-red-100', text: 'text-brandred', dot: 'bg-brandred' },
};

const StatusBadge = ({ status }) => {
    const cfg = statusConfig[status] || { label: status, bg: 'bg-slate-100', text: 'text-slate-600', dot: 'bg-slate-500' };
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${cfg.bg} ${cfg.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`}></span>
            {cfg.label}
        </span>
    );
};

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);

    const fetchOrders = async () => {
        try {
            const response = await api.get('/orders');
            setOrders(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch orders', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const filtered = orders.filter(o => {
        const searchMatch =
            (o.order_code || '').toLowerCase().includes(search.toLowerCase()) ||
            (o.customer_name || '').toLowerCase().includes(search.toLowerCase()) ||
            (o.showtime?.film?.title || '').toLowerCase().includes(search.toLowerCase());
        const statusMatch = statusFilter === 'all' || o.status === statusFilter;
        return searchMatch && statusMatch;
    });

    // Summary numbers
    const totalRevenue = orders.filter(o => o.status === 'paid').reduce((sum, o) => sum + (o.total_price || 0), 0);
    const paidCount = orders.filter(o => o.status === 'paid').length;
    const pendingCount = orders.filter(o => o.status === 'pending').length;

    const handleExport = () => {
        const printWindow = window.open('', '_blank');
        const date = new Date().toLocaleDateString('id-ID', { dateStyle: 'long' });
        const rows = filtered.map(o => `
            <tr>
                <td>${o.order_code}</td>
                <td>${new Date(o.created_at).toLocaleString('id-ID')}</td>
                <td>${o.customer_name || 'Walk-in Guest'}</td>
                <td>${o.showtime?.film?.title || '-'}</td>
                <td>${o.showtime?.studio?.name || '-'}</td>
                <td>${o.order_tickets?.length || 0} tiket</td>
                <td>Rp ${(o.total_price || 0).toLocaleString()}</td>
                <td>${o.status.toUpperCase()}</td>
            </tr>`).join('');
        printWindow.document.write(`<!DOCTYPE html><html><head><title>Ticketoon - Order Report</title>
        <style>body{font-family:Arial,sans-serif;padding:30px;font-size:12px;}
        h1{font-size:20px;margin-bottom:4px;}p{color:#64748b;margin-bottom:20px;}
        table{width:100%;border-collapse:collapse;}th,td{border:1px solid #e2e8f0;padding:8px 10px;text-align:left;}
        th{background:#f8fafc;font-weight:bold;font-size:11px;text-transform:uppercase;color:#64748b;}
        tr:nth-child(even){background:#f8fafc;}.paid{color:#059669;font-weight:bold;}.pending{color:#d97706;}.cancelled{color:#e63946;}
        .footer{margin-top:20px;font-size:11px;color:#94a3b8;}</style></head><body>
        <h1>Ticketoon — Order Report</h1>
        <p>Generated: ${date} &nbsp;&bull;&nbsp; Total: ${filtered.length} orders &nbsp;&bull;&nbsp; Revenue: Rp ${totalRevenue.toLocaleString()}</p>
        <table><thead><tr><th>Code</th><th>Date</th><th>Customer</th><th>Film</th><th>Studio</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>${rows}</tbody></table>
        <div class="footer">Ticketoon Admin Panel — Confidential</div>
        </body></html>`);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => printWindow.print(), 300);
    };

    return (
        <div className="max-w-7xl mx-auto pb-10">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white">Order Management</h1>
                    <p className="text-sm text-slate-500 mt-1">Track and manage all cinema ticket transactions</p>
                </div>
                <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
                    <Download className="h-4 w-4" />
                    Export
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm p-5 flex items-center gap-4">
                    <div className="p-3 bg-brandred/10 rounded-lg"><TrendingUp className="h-5 w-5 text-brandred" /></div>
                    <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Revenue</p>
                        <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">Rp {totalRevenue.toLocaleString()}</p>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm p-5 flex items-center gap-4">
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg"><CheckCircle className="h-5 w-5 text-emerald-600" /></div>
                    <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completed Orders</p>
                        <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{paidCount}</p>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm p-5 flex items-center gap-4">
                    <div className="p-3 bg-amber-50 dark:bg-amber-900/30 rounded-lg"><Clock className="h-5 w-5 text-amber-600" /></div>
                    <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending</p>
                        <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{pendingCount}</p>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm p-4 flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search by order code, customer, or film..."
                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-brandred/30 focus:border-brandred text-slate-700 dark:text-slate-200 placeholder-slate-400 transition-all"
                    />
                </div>
                <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                        className="pl-10 pr-10 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brandred/30 text-slate-700 dark:text-slate-200 appearance-none cursor-pointer min-w-[160px] transition-all">
                        <option value="all">All Status</option>
                        <option value="paid">Paid</option>
                        <option value="pending">Pending</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">All Transactions</h2>
                        <p className="text-xs text-slate-500 mt-0.5">{filtered.length} orders found</p>
                    </div>
                    <ShoppingCart className="h-5 w-5 text-slate-400" />
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="animate-spin h-8 w-8 border-4 border-brandred border-t-transparent rounded-full"></div>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <ShoppingCart className="h-12 w-12 text-slate-200 dark:text-slate-700 mb-4" />
                        <p className="text-slate-500 font-medium">No orders found</p>
                        <p className="text-sm text-slate-400 mt-1">Try adjusting your search or filters</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                            <thead className="bg-slate-50/60 dark:bg-slate-800/50">
                                <tr>
                                    {['Order Code', 'Date & Time', 'Customer', 'Film / Studio', 'Items', 'Total', 'Status', 'Action'].map(h => (
                                        <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                {filtered.map(order => (
                                    <tr key={order.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                                        <td className="px-5 py-4">
                                            <span className="text-sm font-bold text-slate-900 dark:text-white font-mono">#{order.order_code}</span>
                                        </td>
                                        <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">
                                            {new Date(order.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            <div className="text-xs text-slate-400">{new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{order.customer_name || 'Walk-in Guest'}</span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="text-sm font-medium text-slate-800 dark:text-slate-200">{order.showtime?.film?.title || '-'}</div>
                                            <div className="text-xs text-slate-400 mt-0.5">{order.showtime?.studio?.name || ''}</div>
                                        </td>
                                        <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-400">
                                            <div>{order.order_tickets?.length || 0} ticket(s)</div>
                                            {(order.order_foods?.length > 0) && (
                                                <div className="text-xs text-slate-400">{order.order_foods.length} food item(s)</div>
                                            )}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className="text-sm font-bold text-slate-900 dark:text-white">Rp {(order.total_price || 0).toLocaleString()}</span>
                                        </td>
                                        <td className="px-5 py-4"><StatusBadge status={order.status} /></td>
                                        <td className="px-5 py-4">
                                            <button onClick={() => setSelectedOrder(order)}
                                                className="p-1.5 text-slate-400 hover:text-brandred hover:bg-brandred/10 rounded-lg transition-colors" title="View Details">
                                                <Eye className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Order Detail Modal */}
            {selectedOrder && (
                <div
                    className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setSelectedOrder(null)}
                >
                    <div
                        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
                            <div>
                                <h2 className="text-lg font-black text-slate-900">Order Details</h2>
                                <p className="text-xs text-slate-400 mt-0.5 font-mono">#{selectedOrder.order_code}</p>
                            </div>
                            <StatusBadge status={selectedOrder.status} />
                        </div>
                        <div className="px-6 py-5 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Customer</p>
                                    <p className="text-sm font-semibold text-slate-800 mt-1">{selectedOrder.customer_name || 'Walk-in Guest'}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Payment</p>
                                    <p className="text-sm font-semibold text-slate-800 mt-1 capitalize">{selectedOrder.payment_method || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Film</p>
                                    <p className="text-sm font-semibold text-slate-800 mt-1">{selectedOrder.showtime?.film?.title || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Studio</p>
                                    <p className="text-sm font-semibold text-slate-800 mt-1">{selectedOrder.showtime?.studio?.name || '-'}</p>
                                </div>
                            </div>

                            {selectedOrder.order_tickets?.length > 0 && (
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Seats</p>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedOrder.order_tickets.map((t, i) => (
                                            <span key={i} className="px-2.5 py-1 bg-brandred/10 text-brandred text-xs font-bold rounded-lg">
                                                {t.seat?.row_label}{t.seat?.seat_number}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {selectedOrder.order_foods?.length > 0 && (
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Concessions</p>
                                    <div className="space-y-1">
                                        {selectedOrder.order_foods.map((f, i) => (
                                            <div key={i} className="flex justify-between text-sm">
                                                <span className="text-slate-700">{f.food?.name} x{f.quantity}</span>
                                                <span className="font-semibold text-slate-800">Rp {((f.food?.price || 0) * f.quantity).toLocaleString()}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                                <span className="text-base font-bold text-slate-800">Grand Total</span>
                                <span className="text-xl font-black text-brandred">Rp {(selectedOrder.total_price || 0).toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100">
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="w-full py-2.5 bg-brandred text-white font-bold text-sm rounded-lg hover:bg-brandred/90 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Orders;
