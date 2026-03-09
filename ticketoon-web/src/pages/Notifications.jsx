import { useState, useEffect } from 'react';
import { useToast } from '../context/ToastContext';
import { Bell, CheckCircle, XCircle, Image as ImageIcon, User, CreditCard, DollarSign } from 'lucide-react';
import api from '../services/api';

const Notifications = () => {
    const toast = useToast();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const fetchPendingOrders = async () => {
        try {
            const response = await api.get('/orders/pending-verification');
            setOrders(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch pending orders', error);
            toast.error('Failed to load pending verifications');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingOrders();
    }, []);

    const handleVerify = async (orderId) => {
        setActionLoading(orderId);
        try {
            await api.post(`/orders/${orderId}/verify`);
            toast.success('Order verified successfully!');
            setOrders(prev => prev.filter(o => o.id !== orderId));
            setSelectedOrder(null);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to verify order');
        } finally {
            setActionLoading(null);
        }
    };

    const handleReject = async (orderId) => {
        setActionLoading(orderId);
        try {
            await api.post(`/orders/${orderId}/reject`);
            toast.success('Order rejected');
            setOrders(prev => prev.filter(o => o.id !== orderId));
            setSelectedOrder(null);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to reject order');
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin h-8 w-8 border-4 border-brandred border-t-transparent rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto pb-12">
            <div className="mb-8">
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">Payment Verification</h1>
                <p className="text-sm text-slate-500 mt-1">Review and verify pending payment orders</p>
            </div>

            {orders.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full mb-4">
                        <CheckCircle className="h-8 w-8 text-emerald-600" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">All Caught Up!</h3>
                    <p className="text-sm text-slate-500 mt-1">No pending payment verifications</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                    {orders.map(order => (
                        <div 
                            key={order.id} 
                            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                        >
                            <div className="p-5">
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <span className="inline-block px-2 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-bold rounded-lg mb-2">
                                            Pending Verification
                                        </span>
                                        <h3 className="text-lg font-black text-slate-900 dark:text-white font-mono">
                                            #{order.order_code}
                                        </h3>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xl font-black text-brandred">
                                            Rp {(order.total_price || 0).toLocaleString()}
                                        </p>
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            {new Date(order.created_at).toLocaleDateString('id-ID', { 
                                                day: '2-digit', month: 'short', year: 'numeric' 
                                            })}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-3 mb-5">
                                    <div className="flex items-center gap-3 text-sm">
                                        <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                                            <User className="h-4 w-4 text-slate-500" />
                                        </div>
                                        <span className="font-medium text-slate-700 dark:text-slate-300">
                                            {order.customer_name || 'Walk-in Guest'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm">
                                        <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                                            <CreditCard className="h-4 w-4 text-slate-500" />
                                        </div>
                                        <span className="font-medium text-slate-700 dark:text-slate-300 capitalize">
                                            {order.payment_method || 'Bank Transfer'}
                                        </span>
                                    </div>
                                    {order.payment_proof && (
                                        <div className="flex items-center gap-3 text-sm">
                                            <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                                                <ImageIcon className="h-4 w-4 text-slate-500" />
                                            </div>
                                            <button
                                                onClick={() => setSelectedOrder(order)}
                                                className="font-medium text-brandred hover:underline"
                                            >
                                                View Payment Proof
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => handleVerify(order.id)}
                                        disabled={actionLoading === order.id}
                                        className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white font-bold text-sm rounded-xl hover:bg-emerald-700 active:scale-95 transition-all disabled:opacity-60"
                                    >
                                        {actionLoading === order.id ? (
                                            <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                                        ) : (
                                            <CheckCircle className="h-4 w-4" />
                                        )}
                                        Verify
                                    </button>
                                    <button
                                        onClick={() => handleReject(order.id)}
                                        disabled={actionLoading === order.id}
                                        className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold text-sm rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-brandred active:scale-95 transition-all disabled:opacity-60"
                                    >
                                        <XCircle className="h-4 w-4" />
                                        Reject
                                    </button>
                                </div>
                            </div>

                            {order.order_tickets?.length > 0 && (
                                <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Tickets</p>
                                    <div className="flex flex-wrap gap-1">
                                        {order.order_tickets.map((t, i) => (
                                            <span key={i} className="px-2 py-0.5 bg-brandred/10 text-brandred text-xs font-bold rounded">
                                                {t.seat?.row_label}{t.seat?.seat_number}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {selectedOrder && selectedOrder.payment_proof && (
                <div
                    className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setSelectedOrder(null)}
                >
                    <div
                        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                            <div>
                                <h2 className="text-lg font-black text-slate-900 dark:text-white">Payment Proof</h2>
                                <p className="text-xs text-slate-400 mt-0.5 font-mono">#{selectedOrder.order_code}</p>
                            </div>
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <XCircle className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="p-6">
                            <img
                                src={selectedOrder.payment_proof}
                                alt="Payment Proof"
                                className="w-full h-auto rounded-lg"
                            />
                        </div>
                        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex gap-3">
                            <button
                                onClick={() => handleVerify(selectedOrder.id)}
                                disabled={actionLoading === selectedOrder.id}
                                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white font-bold text-sm rounded-xl hover:bg-emerald-700 disabled:opacity-60"
                            >
                                <CheckCircle className="h-4 w-4" />
                                Verify Payment
                            </button>
                            <button
                                onClick={() => handleReject(selectedOrder.id)}
                                disabled={actionLoading === selectedOrder.id}
                                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-sm rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-brandred disabled:opacity-60"
                            >
                                <XCircle className="h-4 w-4" />
                                Reject
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Notifications;
